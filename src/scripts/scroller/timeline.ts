import { blobFrames } from "./blob";
import { gsap, Observer } from "./gsap";

const focalSnapPositions = [
  ["snap-cover", "cover"],
  ["snap-rounded-copy", "cover+=1.58"],
  ["snap-rounded-question", "cover+=2.3"],
  ["snap-tagged-copy", "tagged+=1.52"],
  ["snap-void", "void+=0.94"],
  ["snap-scanner-recognition", "scanner+=1.76"],
  ["snap-tracking", "tracking+=0.98"],
  ["snap-confirmation", "confirmation+=0.96"],
  ["snap-handoff", "handoff+=0.96"],
  ["snap-audit", "audit+=0.83"],
  ["snap-arrival", "arrival+=0.83"],
  ["snap-progress", "progress+=0.96"],
  ["snap-contact", "contact+=0.96"],
  ["snap-footer", "end"],
] as const;

export const createTimeline = (scrollArea: HTMLElement, stage: HTMLElement) => {
  const blob = stage.querySelector<HTMLElement>("[data-blob]");
  const receipt = stage.querySelector<HTMLElement>("[data-receipt]");
  const receiptExtension = stage.querySelector<HTMLElement>(
    "[data-receipt-extension]",
  );
  const trackingId = stage.querySelector<HTMLElement>("[data-tracking-id]");
  const receiptQr = stage.querySelector<HTMLElement>("[data-receipt-qr]");
  const scannerQrTarget = stage.querySelector<HTMLElement>(
    "[data-scanner-qr-target]",
  );
  const scannerQr = stage.querySelector<HTMLElement>("[data-scanner-qr]");
  const scannerBrackets = stage.querySelector<HTMLElement>(
    "[data-scanner-brackets]",
  );

  if (
    !blob ||
    !receipt ||
    !receiptExtension ||
    !trackingId ||
    !receiptQr ||
    !scannerQrTarget ||
    !scannerQr ||
    !scannerBrackets
  )
    return;

  gsap.set(
    [
      "[data-rounded]",
      "[data-header-lockup]",
      "[data-tagged-copy]",
      "[data-void-copy]",
      "[data-scanner]",
      "[data-tracker]",
      "[data-tracker-copy]",
      "[data-progress]",
      "[data-contact]",
    ],
    { autoAlpha: 0 },
  );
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
  gsap.set(trackingId, {
    height: 0,
    paddingBottom: 0,
    autoAlpha: 0,
  });
  gsap.set(scannerBrackets, { autoAlpha: 0 });
  gsap.set("[data-footer-lockup]", { autoAlpha: 1, y: 0 });
  gsap.set("[data-footer-nav]", { y: 0 });
  gsap.set("[data-tracking-line]", {
    scaleY: 0,
    transformOrigin: "top",
  });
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
    ['[data-tracking-step="audited"]', '[data-tracking-step="released"]'],
    { color: "#a8a29e" },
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
    x: blobFrames[0].x,
    y: blobFrames[0].y,
    rotation: blobFrames[0].rotation,
    scale: blobFrames[0].scale,
    autoAlpha: 1,
  });

  const defaults = { duration: 0.72, ease: "power2.inOut" };
  const story = gsap.timeline({ defaults }).addLabel("cover", 0);

  blobFrames.slice(1).forEach((frame, index) => {
    story
      .to(blob, {
        x: frame.x,
        y: frame.y,
        rotation: frame.rotation,
        scale: frame.scale,
        duration: blobFrames[index].duration,
        ease: "sine.inOut",
      })
      .addLabel(frame.label, ">");
  });

  const intro = gsap
    .timeline({ defaults })
    .to(
      "[data-cover-headline] > .story-line",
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
    .to(
      "[data-cover-imagine] > .story-line",
      { autoAlpha: 0, duration: 0.46, ease: "power2.out" },
      0.96,
    )
    .set("[data-rounded-copy]", { autoAlpha: 1 }, 0.96)
    .fromTo(
      "[data-rounded-copy] .story-line",
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.96,
    )
    .to(
      receipt,
      {
        y: () => window.innerHeight * 0.345,
        duration: 1.32,
        ease: "sine.inOut",
      },
      1.68,
    )
    .set("[data-rounded-question]", { autoAlpha: 1 }, 1.84)
    .fromTo(
      "[data-rounded-question] .story-line",
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      1.84,
    );

  const taggedCopy = stage.querySelector<HTMLElement>("[data-tagged-copy]");
  const taggedLockupLine = "[data-tagged-copy] .story-line:first-child";
  const taggedLockup = stage.querySelector<HTMLElement>(taggedLockupLine);
  const taggedSupportingLines =
    "[data-tagged-copy] .story-line:not(:first-child)";

  const tagged = gsap
    .timeline({ defaults })
    .set("[data-tagged-copy]", { autoAlpha: 1 }, 0)
    .fromTo(
      taggedLockupLine,
      {
        autoAlpha: 0,
        y: () => {
          if (!taggedCopy || !taggedLockup) return 22;

          const lockupCenter =
            taggedCopy.offsetTop +
            taggedLockup.offsetTop +
            taggedLockup.offsetHeight / 2;

          return stage.clientHeight / 2 - lockupCenter + 22;
        },
      },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1.1,
        ease: "power2.inOut",
      },
      0,
    )
    .to(
      receipt,
      {
        y: () => window.innerHeight * 0.086,
        duration: 1,
        ease: "sine.inOut",
      },
      0.12,
    )
    .to(
      "[data-rounded] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.out",
      },
      0.15,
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
      0.22,
    )
    .set("[data-rounded]", { autoAlpha: 0 }, 0.76)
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
      1.16,
    )
    .to(
      taggedLockupLine,
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        ease: "power2.in",
      },
      1.76,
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
      1.76,
    )
    .set("[data-tagged-copy]", { autoAlpha: 0 }, 2.24)
    .to(
      receipt,
      {
        y: -10,
        duration: 1,
        ease: "sine.inOut",
      },
      2.12,
    );

  const voidScene = gsap
    .timeline({ defaults })
    .fromTo(
      "[data-header-lockup]",
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        ease: "power2.out",
      },
      0.24,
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
      0.28,
    )
    .to(
      trackingId,
      {
        height: "auto",
        paddingBottom: "1rem",
        autoAlpha: 1,
        duration: 0.52,
        ease: "power2.inOut",
      },
      0.42,
    )
    .to("[data-receipt-amount]", { color: "#000", duration: 0.3 }, 0.5)
    .to("[data-receipt-pulse]", { autoAlpha: 0, duration: 0.2 }, 0.5)
    .to(
      "[data-void-copy] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      2.1,
    )
    .to([receipt, "[data-void-copy]"], { autoAlpha: 0 }, 2.1);

  const scanner = gsap
    .timeline({ defaults })
    .set("[data-scanner]", { autoAlpha: 1 }, 0.1)
    .set(receiptQr, { opacity: 0 }, 0.1)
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
        duration: 0.9,
        ease: "power2.inOut",
      },
      0.1,
    )
    .fromTo(
      '[data-scanner-copy="scan"] .story-line',
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.26,
    )
    .set(scannerBrackets, { autoAlpha: 1 }, 1)
    .fromTo(
      '[data-scanner-copy="arrival"] .story-line',
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      1,
    )
    .to(
      '[data-scanner-edge="top-left"]',
      { x: 12, y: 12, duration: 0.32, ease: "power2.inOut" },
      1,
    )
    .to(
      '[data-scanner-edge="bottom-left"]',
      { x: 12, y: -12, duration: 0.32, ease: "power2.inOut" },
      1,
    )
    .to(
      '[data-scanner-edge="top-right"]',
      { x: -12, y: 12, duration: 0.32, ease: "power2.inOut" },
      1,
    )
    .to(
      '[data-scanner-edge="bottom-right"]',
      { x: -12, y: -12, duration: 0.32, ease: "power2.inOut" },
      1,
    )
    .to(
      "[data-scanner-edge]",
      { x: 0, y: 0, duration: 0.44, ease: "power2.inOut" },
      1.32,
    )
    .to("[data-scanner]", { autoAlpha: 0, scale: 0.94 }, 1.88)
    .to(
      "[data-scanner] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.88,
    );

  const tracking = gsap
    .timeline({ defaults })
    .to("[data-tracker]", { autoAlpha: 1 }, 0.26)
    .set('[data-tracker-copy="tracking"]', { autoAlpha: 1 }, 0.28)
    .fromTo(
      '[data-tracker-copy="tracking"] .story-line',
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.28,
    )
    .to('[data-tracker-copy="tracking"]', { autoAlpha: 0, y: -16 }, 1.1)
    .to(
      '[data-tracker-copy="tracking"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.1,
    );

  const confirmation = gsap
    .timeline({ defaults })
    .to('[data-dot-ring="collected"]', { autoAlpha: 0 }, 0.12)
    .to('[data-dot-ring="audited"]', { autoAlpha: 1 }, 0.24)
    .to("[data-tracking-line]", { scaleY: 0.5 }, 0.12)
    .to('[data-tracking-step="audited"]', { color: "#44403c" }, 0.18)
    .to('[data-status="collected-pending"]', { autoAlpha: 0 }, 0.08)
    .to('[data-status="collected-verified"]', { autoAlpha: 1 }, 0.2)
    .to('[data-status="audited-trustee"]', { autoAlpha: 0 }, 0.08)
    .to('[data-status="audited-pending"]', { autoAlpha: 1 }, 0.2)
    .set('[data-tracker-copy="confirmation"]', { autoAlpha: 1 }, 0.26)
    .fromTo(
      '[data-tracker-copy="confirmation"] .story-line',
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.26,
    )
    .to('[data-tracker-copy="confirmation"]', { autoAlpha: 0, y: -16 }, 1.1)
    .to(
      '[data-tracker-copy="confirmation"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.1,
    );

  const handoff = gsap
    .timeline({ defaults })
    .to('[data-dot-ring="audited"]', { autoAlpha: 0 }, 0.12)
    .to('[data-dot-core="audited"]', { backgroundColor: "#1400ff" }, 0.12)
    .to('[data-dot-ring="released"]', { autoAlpha: 1 }, 0.24)
    .to("[data-tracking-line]", { scaleY: 1 }, 0.12)
    .to('[data-status="audited-pending"]', { autoAlpha: 0 }, 0.08)
    .to('[data-status="audited-verified"]', { autoAlpha: 1 }, 0.2)
    .to('[data-status="released-charity"]', { autoAlpha: 0 }, 0.08)
    .to('[data-status="released-pending"]', { autoAlpha: 1 }, 0.2)
    .set('[data-tracker-copy="handoff"]', { autoAlpha: 1 }, 0.26)
    .fromTo(
      '[data-tracker-copy="handoff"] .story-line',
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.26,
    )
    .to('[data-tracker-copy="handoff"]', { autoAlpha: 0, y: -16 }, 1.1)
    .to(
      '[data-tracker-copy="handoff"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.1,
    );

  const audit = gsap
    .timeline({ defaults })
    .set('[data-tracker-copy="audit"]', { autoAlpha: 1 }, 0.26)
    .fromTo(
      '[data-tracker-copy="audit"] .story-line',
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.26,
    )
    .to('[data-tracker-copy="audit"]', { autoAlpha: 0, y: -16 }, 1.1)
    .to(
      '[data-tracker-copy="audit"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.1,
    );

  const arrival = gsap
    .timeline({ defaults })
    .to('[data-dot-ring="released"]', { autoAlpha: 0 }, 0.12)
    .to('[data-dot-core="released"]', { backgroundColor: "#1400ff" }, 0.12)
    .to('[data-tracking-step="released"]', { color: "#44403c" }, 0.18)
    .to('[data-status="released-pending"]', { autoAlpha: 0 }, 0.08)
    .to('[data-status="released-verified"]', { autoAlpha: 1 }, 0.2)
    .set('[data-tracker-copy="arrival"]', { autoAlpha: 1 }, 0.26)
    .fromTo(
      '[data-tracker-copy="arrival"] .story-line',
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.26,
    )
    .to(
      ["[data-tracker]", '[data-tracker-copy="arrival"]'],
      { autoAlpha: 0, y: -16 },
      1.08,
    )
    .to(
      '[data-tracker-copy="arrival"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.08,
    );

  const progress = gsap
    .timeline({ defaults })
    .to("[data-progress]", { autoAlpha: 1 }, 0.24)
    .fromTo(
      "[data-progress] .story-line",
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.24,
    )
    .to(
      ["[data-progress]", "[data-header-lockup]"],
      { autoAlpha: 0, y: -16 },
      1.08,
    )
    .to(
      "[data-progress] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.08,
    );

  const contact = gsap
    .timeline({ defaults })
    .to("[data-contact]", { autoAlpha: 1 }, 0.24)
    .fromTo(
      "[data-contact-copy] .story-line",
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
      },
      0.24,
    )
    .to("[data-contact-copy]", { autoAlpha: 0, y: -24 }, 1.08)
    .to(
      "[data-contact-copy] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      1.08,
    );

  const footer = gsap
    .timeline({ defaults })
    .to("[data-footer-nav]", { y: () => -window.innerHeight * 0.42 }, 0.08)
    .to("[data-footer-nav] a", { color: "#a8a29e" }, 0.08)
    .to(
      ["[data-footer-nav] > :first-child", "[data-footer-nav] > :nth-child(2)"],
      { opacity: 1 },
      0.08,
    )
    .to("[data-footer-lockup]", { y: () => -window.innerHeight * 0.28 }, 0.08);

  story
    .add(intro, "cover")
    .add(tagged, "tagged-=0.12")
    .add(voidScene, "void")
    .add(scanner, "scanner")
    .add(tracking, "tracking")
    .add(confirmation, "confirmation")
    .add(handoff, "handoff")
    .add(audit, "audit")
    .add(arrival, "arrival")
    .add(progress, "progress")
    .add(contact, "contact")
    .add(footer, "footer");

  focalSnapPositions.forEach(([label, position]) => {
    story.addLabel(label, position);
  });

  const snapProgress = focalSnapPositions.map(
    ([label]) => story.labels[label] / story.duration(),
  );

  let currentSnapIndex = 0;
  let gestureActive = false;
  let isAnimating = false;

  const closestSnapIndex = (progress: number) =>
    snapProgress.reduce(
      (closestIndex, snap, index) =>
        Math.abs(snap - progress) <
        Math.abs(snapProgress[closestIndex] - progress)
          ? index
          : closestIndex,
      0,
    );

  const scrollTimeline = gsap
    .timeline({
      scrollTrigger: {
        id: "story",
        trigger: scrollArea,
        start: "top top",
        end: () =>
          `+=${window.innerHeight * (blobFrames.length - 1)}`,
        pin: stage,
        scrub: true,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onRefresh: (self) => {
          currentSnapIndex = closestSnapIndex(self.progress);
        },
        onUpdate: (self) => {
          if (!gestureActive && !isAnimating) {
            currentSnapIndex = closestSnapIndex(self.progress);
          }
        },
      },
    })
    .add(story);

  const storyTrigger = scrollTimeline.scrollTrigger;
  if (!storyTrigger) return;

  const stepToSnap = (direction: -1 | 1) => {
    if (gestureActive || isAnimating) return;

    gestureActive = true;
    const nextSnapIndex = gsap.utils.clamp(
      0,
      snapProgress.length - 1,
      currentSnapIndex + direction,
    );

    if (nextSnapIndex === currentSnapIndex) return;

    currentSnapIndex = nextSnapIndex;
    isAnimating = true;

    gsap.to(window, {
      scrollTo: {
        y: Math.round(
          storyTrigger.start +
            snapProgress[currentSnapIndex] *
              (storyTrigger.end - storyTrigger.start),
        ),
        autoKill: false,
      },
      duration: 0.8,
      ease: "power2.inOut",
      overwrite: true,
      onComplete: () => {
        isAnimating = false;
      },
      onInterrupt: () => {
        isAnimating = false;
      },
    });
  };

  Observer.create({
    id: "story-steps",
    target: window,
    type: "wheel,touch,pointer",
    wheelSpeed: -1,
    tolerance: 10,
    dragMinimum: 10,
    lockAxis: true,
    preventDefault: true,
    allowClicks: true,
    ignore: "a, button, input, textarea, select",
    ignoreCheck: () => {
      const scroll = storyTrigger.scroll();
      return scroll < storyTrigger.start || scroll > storyTrigger.end;
    },
    onUp: () => stepToSnap(1),
    onDown: () => stepToSnap(-1),
    onStopDelay: 0.15,
    onStop: () => {
      gestureActive = false;
    },
  });
};
