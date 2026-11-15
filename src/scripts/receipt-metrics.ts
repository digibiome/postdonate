import gsap from "gsap";

/** Elements the receipt measurements read. */
interface ReceiptElements {
  /** Gets the measured sizes as custom properties for the stacked grids. */
  section: HTMLElement;
  /** The scene that holds `pin` in flow; receipt-pin starts at its top. */
  scene: HTMLElement;
  /** `#receipt-pin`, the pinned figure. */
  pin: HTMLElement;
  /** `#receipt`, the article moved with `y` inside the pin. */
  receipt: HTMLElement;
  /** `#receipt-qr`, the footer that opens from height 0. */
  qr: HTMLElement;
  /** The QR code svg inside `qr`. */
  qrSvg: SVGSVGElement;
  /** The SST row, the last row showing while the receipt peeks. */
  sst: HTMLElement;
}

/**
 * Receipt sizes and the `y` values (translateY of `#receipt`) that place
 * it, shared by both receiptory layouts. Sizes are cached by `measure()`
 * so scrub refreshes, which run at arbitrary scrollY and possibly
 * mid-expand, never read a half-open QR or flash its height. Every `y`
 * is a function for function-based tween values.
 */
export function receiptMetrics({
  section,
  scene,
  pin,
  receipt,
  qr,
  qrSvg,
  sst,
}: ReceiptElements) {
  let collapsedHeight = 0;
  let qrOpenHeight = 0;
  let qrSvgHeight = 0;
  /** Offsets from pin top when receipt y=0 and the QR is fully open. */
  let qrSvgCenterFromPinTop = 0;
  let openBottomFromPinTop = 0;

  const receiptY = () => Number(gsap.getProperty(receipt, "y")) || 0;

  /** Descendant viewport top/bottom as if #receipt translateY were 0. */
  function rectWithoutReceiptY(el: Element) {
    const r = el.getBoundingClientRect();
    const y = receiptY();
    return { top: r.top - y, bottom: r.bottom - y, height: r.height };
  }

  /**
   * Re-read every cached size and leave the QR footer at the height it
   * had. Live rects are read in the same frame and only differences from
   * the pin's top are kept, so this holds at any scrollY and pin state,
   * but only while no pin trigger holds the pin at an inline size from an
   * earlier layout: at init, or on ScrollTrigger's "revert" event.
   */
  function measure() {
    const prevQr = gsap.getProperty(qr, "height");

    // Rect heights, not offsetHeight: its rounding depends on the box's
    // sub-pixel position, which differs between refresh scrollYs. Round
    // the open height up: GSAP rounds px heights it tweens, and rounding
    // down would clip the footer's last line.
    gsap.set(qr, { height: "auto" });
    qrOpenHeight = Math.ceil(qr.getBoundingClientRect().height);

    gsap.set(qr, { height: qrOpenHeight });
    const pinRectTop = pin.getBoundingClientRect().top;
    const svgRect = qrSvg.getBoundingClientRect();
    // Subtract live receipt y so we don't need to clear the transform.
    qrSvgCenterFromPinTop =
      svgRect.top + svgRect.height / 2 - pinRectTop - receiptY();
    openBottomFromPinTop = rectWithoutReceiptY(receipt).bottom - pinRectTop;
    qrSvgHeight = svgRect.height;

    gsap.set(qr, { height: 0 });
    collapsedHeight = pin.getBoundingClientRect().height;

    gsap.set(qr, { height: prevQr });

    // Stacked layout: #receiptory-2's mid-gap around the centered
    // collapsed receipt; #receiptory-4 fills the space below the centered
    // svg and #receiptory-5 uses it as the mid-gap around the svg.
    section.style.setProperty("--receipt-collapsed-h", `${collapsedHeight}px`);
    section.style.setProperty("--qr-svg-h", `${qrSvgHeight}px`);
  }

  /**
   * Viewport top of #receipt-pin while a pin trigger holds it, from
   * layout only, so it is valid at any scrollY and pin state. Don't read
   * the pin's live rect: refresh runs at scroll 0 and, past the pin's
   * end, re-applies the pin's after state (in flow, translated by the
   * whole pinned distance) before later tweens read it (#22). The pin's
   * slot box (the pin-spacer, GSAP's default pinSpacer class, while a pin
   * trigger exists; else the reverted pin itself) never takes that
   * translate or fixed positioning, and receipt-pin starts at "<scene>
   * top top", so slot top − scene top is the pinned top. The receipt pins
   * abut (one ends where the next starts), so this holds for each of them.
   */
  const pinTop = () => {
    const slot = pin.parentElement === scene ? pin : pin.parentElement;
    return (
      (slot ?? pin).getBoundingClientRect().top -
      scene.getBoundingClientRect().top
    );
  };

  // Layout gap SST.bottom → pin.bottom (pin bottom assumed on the fold).
  // Same-frame difference of two rects inside the pin, so any pin
  // translate cancels and this holds at any refresh scrollY.
  const peekY = () =>
    pin.getBoundingClientRect().bottom - rectWithoutReceiptY(sst).bottom;

  /** y that centers the collapsed receipt. */
  const centerY = () => (window.innerHeight - collapsedHeight) / 2 - pinTop();

  /** y that centers the open receipt, tag line included. */
  const openCenterY = () =>
    (window.innerHeight - openBottomFromPinTop) / 2 - pinTop();

  /** y that places the QR svg at viewport middle (QR open). */
  const qrSvgCenterY = () =>
    window.innerHeight / 2 - pinTop() - qrSvgCenterFromPinTop;

  return {
    measure,
    pinTop,
    peekY,
    centerY,
    openCenterY,
    qrSvgCenterY,
    qrOpenHeight: () => qrOpenHeight,
    qrSvgHeight: () => qrSvgHeight,
    openBottomFromPinTop: () => openBottomFromPinTop,
    /** Open receipt bottom (tracking ID, torn edge) below the svg center. */
    openBottomBelowQrSvgCenter: () =>
      openBottomFromPinTop - qrSvgCenterFromPinTop,
  };
}
