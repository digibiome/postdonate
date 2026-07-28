import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const INTRO_SEQUENCE_EXTRA = 2;
const TAGGED_SEQUENCE_EXTRA = 1;
const VOID_SEQUENCE_EXTRA = 1;
const SCANNER_SEQUENCE_EXTRA = 0.8;
const TIMELINE_UNITS =
  12 +
  INTRO_SEQUENCE_EXTRA +
  TAGGED_SEQUENCE_EXTRA +
  VOID_SEQUENCE_EXTRA +
  SCANNER_SEQUENCE_EXTRA;
const framePosition = (index: number) => {
  if (index === 0) return 0;

  return (
    index +
    INTRO_SEQUENCE_EXTRA +
    (index >= 2 ? TAGGED_SEQUENCE_EXTRA : 0) +
    (index >= 3 ? VOID_SEQUENCE_EXTRA : 0) +
    (index >= 4 ? SCANNER_SEQUENCE_EXTRA : 0)
  );
};
const afterIntro = (position: number) =>
  position +
  INTRO_SEQUENCE_EXTRA +
  (position >= 2 ? TAGGED_SEQUENCE_EXTRA : 0) +
  (position >= 3 ? VOID_SEQUENCE_EXTRA : 0) +
  (position >= 4 ? SCANNER_SEQUENCE_EXTRA : 0);

type StoryFrameLabel =
  | "cover"
  | "tagged"
  | "void"
  | "scanner"
  | "tracking"
  | "confirmation"
  | "handoff"
  | "audit"
  | "arrival"
  | "progress"
  | "contact"
  | "footer"
  | "end";

interface BlobFrame {
  label: StoryFrameLabel;
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

const storyFrames: BlobFrame[] = [
  { label: "cover", x: -340, y: 200, rotation: 90, scale: 0.74 },
  {
    label: "tagged",
    x: -285,
    y: 45,
    rotation: 86,
    scale: 0.76,
  },
  {
    label: "void",
    x: 405,
    y: 245,
    rotation: 80,
    scale: 0.76,
  },
  {
    label: "scanner",
    x: -215,
    y: 125,
    rotation: 72,
    scale: 0.78,
  },
  { label: "tracking", x: 0, y: 315, rotation: 90, scale: 0.75 },
  {
    label: "confirmation",
    x: -355,
    y: -315,
    rotation: 88,
    scale: 0.76,
  },
  {
    label: "handoff",
    x: -260,
    y: -110,
    rotation: 82,
    scale: 0.76,
  },
  {
    label: "audit",
    x: -70,
    y: -25,
    rotation: 74,
    scale: 0.78,
  },
  {
    label: "arrival",
    x: -330,
    y: 250,
    rotation: 84,
    scale: 0.78,
  },
  {
    label: "progress",
    x: 185,
    y: 275,
    rotation: 92,
    scale: 0.76,
  },
  {
    label: "contact",
    x: 150,
    y: -20,
    rotation: 90,
    scale: 0.68,
  },
  { label: "footer", x: 160, y: 175, rotation: 90, scale: 0.58 },
  { label: "end", x: -200, y: -250, rotation: 90, scale: 0.58 },
];

const selectAll = (root: Element, selector: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));

const prepareStoryLines = (container: HTMLElement) => {
  if (container.querySelector(":scope > [data-story-line]")) return;

  const fragment = document.createDocumentFragment();
  let currentLine: ChildNode[] = [];

  const appendLine = () => {
    const hasContent = currentLine.some(
      (node) => node.nodeType !== Node.TEXT_NODE || node.textContent?.trim(),
    );

    if (hasContent) {
      const line = document.createElement("span");
      line.className = "block will-change-[transform,opacity]";
      line.dataset.storyLine = "";
      currentLine.forEach((node) => line.appendChild(node));
      fragment.append(line);
    }

    currentLine = [];
  };

  Array.from(container.childNodes).forEach((node) => {
    if (node instanceof HTMLBRElement) {
      appendLine();
      return;
    }

    currentLine.push(node);
  });

  appendLine();
  container.replaceChildren(fragment);
};

const initializeScrolly = (root: HTMLElement) => {
  if (root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  selectAll(root, "[data-animate-lines]").forEach(prepareStoryLines);

  const motion = root.querySelector<HTMLElement>("[data-verify-motion]");
  const stage = root.querySelector<HTMLElement>("[data-verify-stage]");
  const blob = root.querySelector<HTMLElement>("[data-blob]");
  const receipt = root.querySelector<HTMLElement>("[data-story-receipt]");
  const receiptExtension = root.querySelector<HTMLElement>(
    "[data-receipt-extension]",
  );
  const trackingIdReveal = root.querySelector<HTMLElement>(
    "[data-tracking-id-reveal]",
  );
  const receiptQr = root.querySelector<HTMLElement>("[data-receipt-qr]");
  const scannerQrTarget = root.querySelector<HTMLElement>(
    "[data-scanner-qr-target]",
  );
  const scannerQr = root.querySelector<HTMLElement>("[data-scanner-qr]");
  const scannerBrackets = root.querySelector<HTMLElement>(
    "[data-scanner-brackets]",
  );

  if (
    !motion ||
    !stage ||
    !blob ||
    !receipt ||
    !receiptExtension ||
    !trackingIdReveal ||
    !receiptQr ||
    !scannerQrTarget ||
    !scannerQr ||
    !scannerBrackets
  )
    return;

  const matchMedia = gsap.matchMedia();

  matchMedia.add(
    "(min-width: 64rem) and (prefers-reduced-motion: no-preference)",
    () => {
      const scope = gsap.context(() => {
        const hiddenAtStart = [
          "[data-rounded]",
          "[data-brand-header]",
          "[data-tagged-copy]",
          "[data-void-copy]",
          "[data-scanner]",
          "[data-tracker]",
          "[data-tracker-copy]",
          "[data-notified]",
          "[data-contact]",
        ];

        gsap.set(hiddenAtStart, { autoAlpha: 0 });
        gsap.set("[data-cover]", { autoAlpha: 1 });
        gsap.set("[data-rounded]", { autoAlpha: 1 });
        gsap.set(["[data-rounded-copy]", "[data-rounded-question]"], {
          autoAlpha: 0,
        });
        gsap.set(receipt, {
          xPercent: -50,
          y: () => window.innerHeight * 0.765,
          autoAlpha: 1,
        });
        gsap.set(receiptExtension, {
          height: 0,
          paddingBottom: 0,
          borderColor: "transparent",
        });
        gsap.set(trackingIdReveal, {
          height: 0,
          paddingBottom: 0,
          autoAlpha: 0,
        });
        gsap.set(scannerBrackets, { autoAlpha: 0 });
        gsap.set("[data-final-lockup]", { autoAlpha: 1, y: 0 });
        gsap.set("[data-footer-nav]", { y: 0 });
        gsap.set("[data-tracking-line]", { scaleY: 0, transformOrigin: "top" });

        gsap.set('[data-dot-core="collected"]', {
          backgroundColor: "#1400ff",
        });
        gsap.set(['[data-dot-core="audited"]', '[data-dot-core="released"]'], {
          backgroundColor: "#d6d3d1",
        });
        gsap.set('[data-dot-ring="collected"]', { autoAlpha: 1 });
        gsap.set(['[data-dot-ring="audited"]', '[data-dot-ring="released"]'], {
          autoAlpha: 0,
        });
        gsap.set('[data-tracking-step="collected"]', { color: "#44403c" });
        gsap.set(
          [
            '[data-tracking-step="audited"]',
            '[data-tracking-step="released"]',
          ],
          {
            color: "#a8a29e",
          },
        );
        gsap.set("[data-status]", { autoAlpha: 0 });
        gsap.set(
          [
            '[data-status="collected-pending"]',
            '[data-status="audited-trustee"]',
            '[data-status="released-charity"]',
          ],
          { autoAlpha: 1 },
        );

        gsap.set(blob, {
          xPercent: -50,
          yPercent: -50,
          x: storyFrames[0].x,
          y: storyFrames[0].y,
          rotation: storyFrames[0].rotation,
          scale: storyFrames[0].scale,
          autoAlpha: 1,
        });

        const timeline = gsap.timeline({
          defaults: { duration: 0.72, ease: "power2.inOut" },
          scrollTrigger: {
            id: "donaid-verify-story",
            trigger: motion,
            start: "top top",
            end: () => `+=${window.innerHeight * TIMELINE_UNITS}`,
            pin: stage,
            scrub: 0.5,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        const roundedCopyEnter = 0.96;
        const scannerQrEnter = afterIntro(3.1);
        const scannerQrMoveDuration = 0.9;
        const scannerQrSettle = scannerQrEnter + scannerQrMoveDuration;

        storyFrames.forEach((frame, index) => {
          const position = framePosition(index);
          timeline.addLabel(frame.label, position);
          if (index === 0) return;
          const previousPosition = framePosition(index - 1);
          timeline.to(
            blob,
            {
              x: frame.x,
              y: frame.y,
              rotation: frame.rotation,
              scale: frame.scale,
              duration: position - previousPosition,
              ease: "sine.inOut",
            },
            previousPosition,
          );
        });

        timeline
          .addLabel("intro-exit", 0)
          .to(
            "[data-cover-headline] > [data-story-line]",
            {
              autoAlpha: 0,
              y: -24,
              duration: 0.52,
              stagger: 0.1,
            },
            0.08,
          )
          .to(
            receipt,
            {
              y: () => window.innerHeight * 0.48,
              duration: 1.68,
              ease: "sine.inOut",
            },
            0,
          )
          .addLabel("rounded-copy-enter", roundedCopyEnter)
          .to(
            "[data-cover-imagine] > [data-story-line]",
            { autoAlpha: 0, duration: 0.46, ease: "power2.out" },
            roundedCopyEnter,
          )
          .set("[data-rounded-copy]", { autoAlpha: 1 }, roundedCopyEnter)
          .to(
            receipt,
            {
              y: () => window.innerHeight * 0.345,
              duration: 1.32,
              ease: "sine.inOut",
            },
            1.68,
          )
          .addLabel("rounded-question-enter", 1.84)
          .set("[data-rounded-question]", { autoAlpha: 1 }, 1.84)
          .set("[data-rounded]", { autoAlpha: 0 }, afterIntro(1.64))
          .set("[data-tagged-copy]", { autoAlpha: 1 }, afterIntro(0.88))
          .to(
            receipt,
            {
              y: () => window.innerHeight * 0.086,
              duration: 1,
              ease: "sine.inOut",
            },
            afterIntro(1),
          )
          .to(
            receiptExtension,
            {
              height: "auto",
              paddingBottom: "0.875rem",
              borderColor: "#000",
              duration: 0.88,
              ease: "power2.inOut",
            },
            afterIntro(1.1),
          )
          .set("[data-tagged-copy]", { autoAlpha: 0 }, afterIntro(2.6))
          .to(
            receipt,
            {
              y: -10,
              duration: 1,
              ease: "sine.inOut",
            },
            afterIntro(2),
          )
          .fromTo(
            "[data-brand-header]",
            { autoAlpha: 0, y: 22 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.46,
              ease: "power2.out",
            },
            afterIntro(2.24),
          )
          .fromTo(
            "[data-void-copy]",
            { autoAlpha: 0, x: -32 },
            {
              autoAlpha: 1,
              x: 0,
              duration: 0.46,
              ease: "power2.out",
            },
            afterIntro(2.28),
          )
          .to(
            trackingIdReveal,
            {
              height: "auto",
              paddingBottom: "1rem",
              autoAlpha: 1,
              duration: 0.52,
              ease: "power2.inOut",
            },
            afterIntro(2.42),
          )
          .to(
            "[data-receipt-donation]",
            { color: "#000", duration: 0.3 },
            afterIntro(2.5),
          )
          .to(
            "[data-donation-pulse]",
            { autoAlpha: 0, duration: 0.2 },
            afterIntro(2.5),
          )
          .to([receipt, "[data-void-copy]"], { autoAlpha: 0 }, scannerQrEnter)
          .set("[data-scanner]", { autoAlpha: 1 }, scannerQrEnter)
          .set(receiptQr, { opacity: 0 }, scannerQrEnter)
          .fromTo(
            scannerQr,
            {
              x: () =>
                receiptQr.getBoundingClientRect().left -
                scannerQrTarget.getBoundingClientRect().left,
              y: () =>
                receiptQr.getBoundingClientRect().top -
                scannerQrTarget.getBoundingClientRect().top,
              scaleX: () =>
                receiptQr.getBoundingClientRect().width /
                scannerQrTarget.getBoundingClientRect().width,
              scaleY: () =>
                receiptQr.getBoundingClientRect().height /
                scannerQrTarget.getBoundingClientRect().height,
              transformOrigin: "top left",
              filter: "grayscale(1)",
            },
            {
              x: 0,
              y: 0,
              scaleX: 1,
              scaleY: 1,
              filter: "grayscale(0)",
              duration: scannerQrMoveDuration,
              ease: "power2.inOut",
            },
            scannerQrEnter,
          )
          .set(scannerBrackets, { autoAlpha: 1 }, scannerQrSettle)
          .to(
            '[data-scanner-edge="top-left"]',
            { x: 12, y: 12, duration: 0.32, ease: "power2.inOut" },
            scannerQrSettle,
          )
          .to(
            '[data-scanner-edge="bottom-left"]',
            { x: 12, y: -12, duration: 0.32, ease: "power2.inOut" },
            scannerQrSettle,
          )
          .to(
            '[data-scanner-edge="top-right"]',
            { x: -12, y: 12, duration: 0.32, ease: "power2.inOut" },
            scannerQrSettle,
          )
          .to(
            '[data-scanner-edge="bottom-right"]',
            { x: -12, y: -12, duration: 0.32, ease: "power2.inOut" },
            scannerQrSettle,
          )
          .to(
            "[data-scanner-edge]",
            { x: 0, y: 0, duration: 0.44, ease: "power2.inOut" },
            scannerQrSettle + 0.32,
          )
          .to("[data-scanner]", { autoAlpha: 0, scale: 0.94 }, afterIntro(4.08))
          .to("[data-tracker]", { autoAlpha: 1 }, afterIntro(4.26))
          .set('[data-tracker-copy="6"]', { autoAlpha: 1 }, afterIntro(4.28))
          .to(
            '[data-tracker-copy="6"]',
            { autoAlpha: 0, y: -16 },
            afterIntro(5.1),
          )
          .set('[data-tracker-copy="7"]', { autoAlpha: 1 }, afterIntro(5.26))
          .to('[data-dot-ring="collected"]', { autoAlpha: 0 }, afterIntro(5.12))
          .to('[data-dot-ring="audited"]', { autoAlpha: 1 }, afterIntro(5.24))
          .to("[data-tracking-line]", { scaleY: 0.5 }, afterIntro(5.12))
          .to(
            '[data-tracking-step="audited"]',
            { color: "#44403c" },
            afterIntro(5.18),
          )
          .to(
            '[data-status="collected-pending"]',
            { autoAlpha: 0 },
            afterIntro(5.08),
          )
          .to(
            '[data-status="collected-verified"]',
            { autoAlpha: 1 },
            afterIntro(5.2),
          )
          .to(
            '[data-status="audited-trustee"]',
            { autoAlpha: 0 },
            afterIntro(5.08),
          )
          .to(
            '[data-status="audited-pending"]',
            { autoAlpha: 1 },
            afterIntro(5.2),
          )
          .to(
            '[data-tracker-copy="7"]',
            { autoAlpha: 0, y: -16 },
            afterIntro(6.1),
          )
          .set('[data-tracker-copy="8"]', { autoAlpha: 1 }, afterIntro(6.26))
          .to('[data-dot-ring="audited"]', { autoAlpha: 0 }, afterIntro(6.12))
          .to(
            '[data-dot-core="audited"]',
            { backgroundColor: "#1400ff" },
            afterIntro(6.12),
          )
          .to('[data-dot-ring="released"]', { autoAlpha: 1 }, afterIntro(6.24))
          .to("[data-tracking-line]", { scaleY: 1 }, afterIntro(6.12))
          .to(
            '[data-status="audited-pending"]',
            { autoAlpha: 0 },
            afterIntro(6.08),
          )
          .to(
            '[data-status="audited-verified"]',
            { autoAlpha: 1 },
            afterIntro(6.2),
          )
          .to(
            '[data-status="released-charity"]',
            { autoAlpha: 0 },
            afterIntro(6.08),
          )
          .to(
            '[data-status="released-pending"]',
            { autoAlpha: 1 },
            afterIntro(6.2),
          )
          .to(
            '[data-tracker-copy="8"]',
            { autoAlpha: 0, y: -16 },
            afterIntro(7.1),
          )
          .set('[data-tracker-copy="9"]', { autoAlpha: 1 }, afterIntro(7.26))
          .to(
            '[data-tracker-copy="9"]',
            { autoAlpha: 0, y: -16 },
            afterIntro(8.1),
          )
          .set('[data-tracker-copy="10"]', { autoAlpha: 1 }, afterIntro(8.26))
          .to('[data-dot-ring="released"]', { autoAlpha: 0 }, afterIntro(8.12))
          .to(
            '[data-dot-core="released"]',
            { backgroundColor: "#1400ff" },
            afterIntro(8.12),
          )
          .to(
            '[data-tracking-step="released"]',
            { color: "#44403c" },
            afterIntro(8.18),
          )
          .to(
            '[data-status="released-pending"]',
            { autoAlpha: 0 },
            afterIntro(8.08),
          )
          .to(
            '[data-status="released-verified"]',
            { autoAlpha: 1 },
            afterIntro(8.2),
          )
          .to(
            ["[data-tracker]", '[data-tracker-copy="10"]'],
            { autoAlpha: 0, y: -16 },
            afterIntro(9.08),
          )
          .to("[data-notified]", { autoAlpha: 1 }, afterIntro(9.24))
          .to(
            ["[data-notified]", "[data-brand-header]"],
            { autoAlpha: 0, y: -16 },
            afterIntro(10.08),
          )
          .to("[data-contact]", { autoAlpha: 1 }, afterIntro(10.24))
          .to(
            "[data-contact-copy]",
            { autoAlpha: 0, y: -24 },
            afterIntro(11.08),
          )
          .to(
            "[data-footer-nav]",
            { y: () => -window.innerHeight * 0.42 },
            afterIntro(11.08),
          )
          .to("[data-footer-nav] a", { color: "#a8a29e" }, afterIntro(11.08))
          .to(
            [
              "[data-footer-nav] > :first-child",
              "[data-footer-nav] > :nth-child(2)",
            ],
            { opacity: 1 },
            afterIntro(11.08),
          )
          .to(
            "[data-final-lockup]",
            { y: () => -window.innerHeight * 0.28 },
            afterIntro(11.08),
          );

        const revealLineCues: Array<[string, number]> = [
          ["[data-rounded-copy]", roundedCopyEnter],
          ["[data-rounded-question]", 1.84],
          ['[data-scanner-copy="scan"]', afterIntro(3.26)],
          ['[data-scanner-copy="arrive"]', scannerQrSettle],
          ['[data-tracker-copy="6"]', afterIntro(4.28)],
          ['[data-tracker-copy="7"]', afterIntro(5.26)],
          ['[data-tracker-copy="8"]', afterIntro(6.26)],
          ['[data-tracker-copy="9"]', afterIntro(7.26)],
          ['[data-tracker-copy="10"]', afterIntro(8.26)],
          ["[data-notified]", afterIntro(9.24)],
          ["[data-contact-copy]", afterIntro(10.24)],
        ];

        revealLineCues.forEach(([selector, position]) => {
          timeline.fromTo(
            `${selector} [data-story-line]`,
            { autoAlpha: 0, y: 22 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.46,
              stagger: 0.08,
              ease: "power2.out",
            },
            position,
          );
        });

        const taggedBrandEnter = afterIntro(0.88);
        const taggedBrandSettle = afterIntro(1.98);
        const taggedCopyEnter = taggedBrandSettle + 0.06;
        const taggedCopyExit = afterIntro(2.12);
        const roundedCopyExit = afterIntro(1.03);
        const taggedBrandLine =
          "[data-tagged-copy] [data-story-line]:first-child";
        const taggedSupportingLines =
          "[data-tagged-copy] [data-story-line]:not(:first-child)";
        const taggedCopy = stage.querySelector<HTMLElement>(
          "[data-tagged-copy]",
        );
        const taggedBrand = stage.querySelector<HTMLElement>(taggedBrandLine);
        const taggedBrandCenteredY = () => {
          if (!taggedCopy || !taggedBrand) return 0;

          const brandCenter =
            taggedCopy.offsetTop +
            taggedBrand.offsetTop +
            taggedBrand.offsetHeight / 2;

          return stage.clientHeight / 2 - brandCenter;
        };

        timeline.to(
          "[data-rounded] [data-story-line]",
          {
            autoAlpha: 0,
            y: -18,
            duration: 0.4,
            stagger: 0.07,
            ease: "power2.out",
          },
          roundedCopyExit,
        );

        timeline
          .fromTo(
            taggedBrandLine,
            {
              autoAlpha: 0,
              y: () => taggedBrandCenteredY() + 22,
            },
            {
              autoAlpha: 1,
              y: 0,
              duration: taggedBrandSettle - taggedBrandEnter,
              ease: "power2.inOut",
            },
            taggedBrandEnter,
          )
          .fromTo(
            taggedSupportingLines,
            { autoAlpha: 0, y: 22 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.08,
              ease: "power2.out",
            },
            taggedCopyEnter,
          )
          .to(
            taggedBrandLine,
            {
              autoAlpha: 0,
              y: -18,
              duration: 0.4,
              ease: "power2.in",
            },
            taggedCopyExit,
          )
          .to(
            taggedSupportingLines,
            {
              autoAlpha: 0,
              x: 28,
              duration: 0.4,
              stagger: 0.07,
              ease: "power2.in",
            },
            taggedCopyExit,
          );

        const hideLineCues: Array<[string, number]> = [
          ["[data-void-copy]", afterIntro(3.1)],
          ["[data-scanner]", afterIntro(4.08)],
          ['[data-tracker-copy="6"]', afterIntro(5.1)],
          ['[data-tracker-copy="7"]', afterIntro(6.1)],
          ['[data-tracker-copy="8"]', afterIntro(7.1)],
          ['[data-tracker-copy="9"]', afterIntro(8.1)],
          ['[data-tracker-copy="10"]', afterIntro(9.08)],
          ["[data-notified]", afterIntro(10.08)],
          ["[data-contact-copy]", afterIntro(11.08)],
        ];

        hideLineCues.forEach(([selector, position]) => {
          timeline.to(
            `${selector} [data-story-line]`,
            {
              autoAlpha: 0,
              y: -18,
              duration: 0.4,
              stagger: 0.07,
              ease: "power2.in",
            },
            position,
          );
        });

        timeline.duration(TIMELINE_UNITS);

        const refreshAfterAssets = async () => {
          await document.fonts.ready;
          const images = selectAll(stage, "img");
          await Promise.allSettled(
            images.map((image) =>
              image instanceof HTMLImageElement && image.decode
                ? image.decode()
                : Promise.resolve(),
            ),
          );
          ScrollTrigger.refresh();
        };

        void refreshAfterAssets();
      }, stage);

      return () => scope.revert();
    },
  );

  const cleanup = () => matchMedia.revert();
  window.addEventListener("pagehide", cleanup, { once: true });
};

document
  .querySelectorAll<HTMLElement>("[data-verify-scrolly]")
  .forEach(initializeScrolly);
