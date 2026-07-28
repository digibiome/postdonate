import { blobFrames } from "./blob";
import { gsap, ScrollTrigger } from "./gsap";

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
  const story = gsap
    .timeline({ defaults, paused: true })
    .addLabel("cover", 0);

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

  story
    .to(
      "[data-cover-headline] > .story-line",
      {
        autoAlpha: 0,
        y: -24,
        duration: 0.52,
        stagger: 0.1,
      },
      "cover+=0.08",
    )
    .to(
      receipt,
      {
        y: () => window.innerHeight * 0.48,
        duration: 1.68,
        ease: "sine.inOut",
      },
      "cover",
    )
    .to(
      "[data-cover-imagine] > .story-line",
      { autoAlpha: 0, duration: 0.46, ease: "power2.out" },
      "cover+=0.96",
    )
    .set("[data-rounded-copy]", { autoAlpha: 1 }, "cover+=0.96")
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
      "cover+=0.96",
    )
    .to(
      receipt,
      {
        y: () => window.innerHeight * 0.345,
        duration: 1.32,
        ease: "sine.inOut",
      },
      "cover+=1.68",
    )
    .set("[data-rounded-question]", { autoAlpha: 1 }, "cover+=1.84")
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
      "cover+=1.84",
    );

  const taggedCopy = stage.querySelector<HTMLElement>("[data-tagged-copy]");
  const taggedLockupLine = "[data-tagged-copy] .story-line:first-child";
  const taggedLockup = stage.querySelector<HTMLElement>(taggedLockupLine);
  const taggedSupportingLines =
    "[data-tagged-copy] .story-line:not(:first-child)";

  story
    .set("[data-tagged-copy]", { autoAlpha: 1 }, "tagged-=0.12")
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
      "tagged-=0.12",
    )
    .to(
      receipt,
      {
        y: () => window.innerHeight * 0.086,
        duration: 1,
        ease: "sine.inOut",
      },
      "tagged",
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
      "tagged+=0.03",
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
      "tagged+=0.1",
    )
    .set("[data-rounded]", { autoAlpha: 0 }, "tagged+=0.64")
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
      "tagged+=1.04",
    )
    .to(
      taggedLockupLine,
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        ease: "power2.in",
      },
      "tagged+=1.64",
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
      "tagged+=1.64",
    )
    .set("[data-tagged-copy]", { autoAlpha: 0 }, "tagged+=2.12")
    .to(
      receipt,
      {
        y: -10,
        duration: 1,
        ease: "sine.inOut",
      },
      "tagged+=2",
    );

  story
    .fromTo(
      "[data-header-lockup]",
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.46,
        ease: "power2.out",
      },
      "void+=0.24",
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
      "void+=0.28",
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
      "void+=0.42",
    )
    .to(
      "[data-receipt-amount]",
      { color: "#000", duration: 0.3 },
      "void+=0.5",
    )
    .to(
      "[data-receipt-pulse]",
      { autoAlpha: 0, duration: 0.2 },
      "void+=0.5",
    )
    .to(
      "[data-void-copy] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      "void+=2.1",
    )
    .to(
      [receipt, "[data-void-copy]"],
      { autoAlpha: 0 },
      "void+=2.1",
    );

  story
    .set("[data-scanner]", { autoAlpha: 1 }, "scanner+=0.1")
    .set(receiptQr, { opacity: 0 }, "scanner+=0.1")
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
      "scanner+=0.1",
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
      "scanner+=0.26",
    )
    .set(scannerBrackets, { autoAlpha: 1 }, "scanner+=1")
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
      "scanner+=1",
    )
    .to(
      '[data-scanner-edge="top-left"]',
      { x: 12, y: 12, duration: 0.32, ease: "power2.inOut" },
      "scanner+=1",
    )
    .to(
      '[data-scanner-edge="bottom-left"]',
      { x: 12, y: -12, duration: 0.32, ease: "power2.inOut" },
      "scanner+=1",
    )
    .to(
      '[data-scanner-edge="top-right"]',
      { x: -12, y: 12, duration: 0.32, ease: "power2.inOut" },
      "scanner+=1",
    )
    .to(
      '[data-scanner-edge="bottom-right"]',
      { x: -12, y: -12, duration: 0.32, ease: "power2.inOut" },
      "scanner+=1",
    )
    .to(
      "[data-scanner-edge]",
      { x: 0, y: 0, duration: 0.44, ease: "power2.inOut" },
      "scanner+=1.32",
    )
    .to(
      "[data-scanner]",
      { autoAlpha: 0, scale: 0.94 },
      "scanner+=1.88",
    )
    .to(
      "[data-scanner] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      "scanner+=1.88",
    );

  story
    .to("[data-tracker]", { autoAlpha: 1 }, "tracking+=0.26")
    .set(
      '[data-tracker-copy="tracking"]',
      { autoAlpha: 1 },
      "tracking+=0.28",
    )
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
      "tracking+=0.28",
    )
    .to(
      '[data-tracker-copy="tracking"]',
      { autoAlpha: 0, y: -16 },
      "tracking+=1.1",
    )
    .to(
      '[data-tracker-copy="tracking"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      "tracking+=1.1",
    );

  story
    .to(
      '[data-dot-ring="collected"]',
      { autoAlpha: 0 },
      "confirmation+=0.12",
    )
    .to(
      '[data-dot-ring="audited"]',
      { autoAlpha: 1 },
      "confirmation+=0.24",
    )
    .to("[data-tracking-line]", { scaleY: 0.5 }, "confirmation+=0.12")
    .to(
      '[data-tracking-step="audited"]',
      { color: "#44403c" },
      "confirmation+=0.18",
    )
    .to(
      '[data-status="collected-pending"]',
      { autoAlpha: 0 },
      "confirmation+=0.08",
    )
    .to(
      '[data-status="collected-verified"]',
      { autoAlpha: 1 },
      "confirmation+=0.2",
    )
    .to(
      '[data-status="audited-trustee"]',
      { autoAlpha: 0 },
      "confirmation+=0.08",
    )
    .to(
      '[data-status="audited-pending"]',
      { autoAlpha: 1 },
      "confirmation+=0.2",
    )
    .set(
      '[data-tracker-copy="confirmation"]',
      { autoAlpha: 1 },
      "confirmation+=0.26",
    )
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
      "confirmation+=0.26",
    )
    .to(
      '[data-tracker-copy="confirmation"]',
      { autoAlpha: 0, y: -16 },
      "confirmation+=1.1",
    )
    .to(
      '[data-tracker-copy="confirmation"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      "confirmation+=1.1",
    );

  story
    .to(
      '[data-dot-ring="audited"]',
      { autoAlpha: 0 },
      "handoff+=0.12",
    )
    .to(
      '[data-dot-core="audited"]',
      { backgroundColor: "#1400ff" },
      "handoff+=0.12",
    )
    .to(
      '[data-dot-ring="released"]',
      { autoAlpha: 1 },
      "handoff+=0.24",
    )
    .to("[data-tracking-line]", { scaleY: 1 }, "handoff+=0.12")
    .to(
      '[data-status="audited-pending"]',
      { autoAlpha: 0 },
      "handoff+=0.08",
    )
    .to(
      '[data-status="audited-verified"]',
      { autoAlpha: 1 },
      "handoff+=0.2",
    )
    .to(
      '[data-status="released-charity"]',
      { autoAlpha: 0 },
      "handoff+=0.08",
    )
    .to(
      '[data-status="released-pending"]',
      { autoAlpha: 1 },
      "handoff+=0.2",
    )
    .set(
      '[data-tracker-copy="handoff"]',
      { autoAlpha: 1 },
      "handoff+=0.26",
    )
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
      "handoff+=0.26",
    )
    .to(
      '[data-tracker-copy="handoff"]',
      { autoAlpha: 0, y: -16 },
      "handoff+=1.1",
    )
    .to(
      '[data-tracker-copy="handoff"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      "handoff+=1.1",
    );

  story
    .set(
      '[data-tracker-copy="audit"]',
      { autoAlpha: 1 },
      "audit+=0.26",
    )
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
      "audit+=0.26",
    )
    .to(
      '[data-tracker-copy="audit"]',
      { autoAlpha: 0, y: -16 },
      "audit+=1.1",
    )
    .to(
      '[data-tracker-copy="audit"] .story-line',
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      "audit+=1.1",
    );

  story
    .to(
      '[data-dot-ring="released"]',
      { autoAlpha: 0 },
      "arrival+=0.12",
    )
    .to(
      '[data-dot-core="released"]',
      { backgroundColor: "#1400ff" },
      "arrival+=0.12",
    )
    .to(
      '[data-tracking-step="released"]',
      { color: "#44403c" },
      "arrival+=0.18",
    )
    .to(
      '[data-status="released-pending"]',
      { autoAlpha: 0 },
      "arrival+=0.08",
    )
    .to(
      '[data-status="released-verified"]',
      { autoAlpha: 1 },
      "arrival+=0.2",
    )
    .set(
      '[data-tracker-copy="arrival"]',
      { autoAlpha: 1 },
      "arrival+=0.26",
    )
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
      "arrival+=0.26",
    )
    .to(
      ["[data-tracker]", '[data-tracker-copy="arrival"]'],
      { autoAlpha: 0, y: -16 },
      "arrival+=1.08",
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
      "arrival+=1.08",
    );

  story
    .to("[data-progress]", { autoAlpha: 1 }, "progress+=0.24")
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
      "progress+=0.24",
    )
    .to(
      ["[data-progress]", "[data-header-lockup]"],
      { autoAlpha: 0, y: -16 },
      "progress+=1.08",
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
      "progress+=1.08",
    );

  story
    .to("[data-contact]", { autoAlpha: 1 }, "contact+=0.24")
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
      "contact+=0.24",
    )
    .to(
      "[data-contact-copy]",
      { autoAlpha: 0, y: -24 },
      "contact+=1.08",
    )
    .to(
      "[data-contact-copy] .story-line",
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.in",
      },
      "contact+=1.08",
    );

  story
    .to(
      "[data-footer-nav]",
      { y: () => -window.innerHeight * 0.42 },
      "footer+=0.08",
    )
    .to(
      "[data-footer-nav] a",
      { color: "#a8a29e" },
      "footer+=0.08",
    )
    .to(
      ["[data-footer-nav] > :first-child", "[data-footer-nav] > :nth-child(2)"],
      { opacity: 1 },
      "footer+=0.08",
    )
    .to(
      "[data-footer-lockup]",
      { y: () => -window.innerHeight * 0.28 },
      "footer+=0.08",
    );

  focalSnapPositions.forEach(([label, position]) => {
    story.addLabel(label, position);
  });

  const focalStopLabels = focalSnapPositions.map(([label]) => label);
  const lastStopIndex = focalStopLabels.length - 1;
  const interactiveSelector =
    "a, button, input, textarea, select, [contenteditable='true']";

  let settledIndex = 0;
  let gestureOriginIndex = 0;
  let gestureAdjacentIndex = 0;
  let gestureTargetIndex = 0;
  let gestureStepDirection: -1 | 0 | 1 = 0;
  let gestureActive = false;
  let gestureStopped = true;
  let transitionSettled = true;
  let programmaticScroll = false;
  let savedScroll = 0;
  let transitionId = 0;
  let refreshFrame = 0;
  let destroyed = false;
  let scrollTween: gsap.core.Tween | null = null;
  let playheadTween: gsap.core.Tween | null = null;

  const stopScroll = (trigger: ScrollTrigger, index: number) =>
    trigger.start +
    (index / lastStopIndex) * (trigger.end - trigger.start);

  const storyTrigger = ScrollTrigger.create({
    id: "story",
    trigger: scrollArea,
    start: "top top",
    end: () => `+=${window.innerHeight * lastStopIndex}`,
    pin: stage,
    invalidateOnRefresh: true,
    anticipatePin: 1,
    onRefresh: (self) => {
      transitionId += 1;
      scrollTween?.kill();
      playheadTween?.kill();
      scrollTween = null;
      playheadTween = null;

      const retainedIndex = gsap.utils.clamp(
        0,
        lastStopIndex,
        gestureActive ? gestureTargetIndex : settledIndex,
      );

      settledIndex = retainedIndex;
      gestureOriginIndex = retainedIndex;
      gestureAdjacentIndex = retainedIndex;
      gestureTargetIndex = retainedIndex;
      gestureStepDirection = 0;
      gestureActive = false;
      gestureStopped = true;
      transitionSettled = true;

      story
        .invalidate()
        .pause()
        .time(story.labels[focalStopLabels[retainedIndex]], true);

      savedScroll = stopScroll(self, retainedIndex);
      programmaticScroll = true;
      window.cancelAnimationFrame(refreshFrame);
      refreshFrame = window.requestAnimationFrame(() => {
        if (destroyed) return;
        self.scroll(savedScroll);
        programmaticScroll = false;
      });
    },
  });

  const finishGesture = () => {
    if (!gestureActive || !gestureStopped || !transitionSettled) return;

    gestureActive = false;
    gestureStepDirection = 0;
    gestureOriginIndex = settledIndex;
    gestureAdjacentIndex = settledIndex;
    gestureTargetIndex = settledIndex;
  };

  const transitionTo = (targetIndex: number) => {
    const targetScroll = stopScroll(storyTrigger, targetIndex);
    const targetTime = story.labels[focalStopLabels[targetIndex]];
    const segmentLength =
      (storyTrigger.end - storyTrigger.start) / lastStopIndex;
    const duration = gsap.utils.clamp(
      0.18,
      0.8,
      (Math.abs(targetScroll - storyTrigger.scroll()) / segmentLength) * 0.8,
    );
    const activeTransitionId = ++transitionId;

    transitionSettled = false;
    programmaticScroll = true;
    scrollTween?.kill();
    playheadTween?.kill();

    let scrollComplete =
      Math.abs(targetScroll - storyTrigger.scroll()) < 0.5;
    let playheadComplete = Math.abs(targetTime - story.time()) < 0.001;

    const completeTransition = () => {
      if (
        activeTransitionId !== transitionId ||
        !scrollComplete ||
        !playheadComplete
      )
        return;

      story.pause().time(targetTime, true);
      storyTrigger.scroll(targetScroll);
      savedScroll = targetScroll;
      settledIndex = targetIndex;
      transitionSettled = true;
      programmaticScroll = false;
      scrollTween = null;
      playheadTween = null;
      finishGesture();
    };

    if (!scrollComplete) {
      scrollTween = gsap.to(window, {
        scrollTo: { y: targetScroll, autoKill: false },
        duration,
        ease: "power2.inOut",
        overwrite: true,
        onComplete: () => {
          scrollComplete = true;
          completeTransition();
        },
      });
    }

    if (!playheadComplete) {
      playheadTween = story.tweenTo(targetTime, {
        duration,
        ease: "power2.inOut",
        overwrite: true,
        onComplete: () => {
          playheadComplete = true;
          completeTransition();
        },
      });
    }

    completeTransition();
  };

  const handleIntent = (direction: -1 | 1, discrete = false) => {
    if (destroyed) return;

    if (!gestureActive) {
      gestureActive = true;
      gestureOriginIndex = settledIndex;
      gestureStepDirection = direction;
      gestureAdjacentIndex = gsap.utils.clamp(
        0,
        lastStopIndex,
        settledIndex + direction,
      );
    }

    gestureStopped = discrete;
    const targetIndex =
      direction === gestureStepDirection
        ? gestureAdjacentIndex
        : gestureOriginIndex;

    if (targetIndex !== gestureTargetIndex) {
      gestureTargetIndex = targetIndex;
      transitionTo(targetIndex);
    }

    finishGesture();
  };

  const restoreScroll = () => {
    if (
      destroyed ||
      programmaticScroll ||
      Math.abs(storyTrigger.scroll() - savedScroll) < 0.5
    )
      return;

    storyTrigger.scroll(savedScroll);
  };

  const observer = ScrollTrigger.observe({
    id: "story-steps",
    target: window,
    type: "wheel,touch,pointer",
    wheelSpeed: -1,
    tolerance: 10,
    dragMinimum: 10,
    lockAxis: true,
    preventDefault: true,
    allowClicks: true,
    ignore: interactiveSelector,
    onUp: () => handleIntent(1),
    onDown: () => handleIntent(-1),
    onPress: (self) => {
      if (ScrollTrigger.isTouch) self.event.preventDefault();
    },
    onStopDelay: 0.18,
    onStop: () => {
      gestureStopped = true;
      finishGesture();
    },
  });

  const handleKeydown = (event: KeyboardEvent) => {
    if (
      event.repeat ||
      !(event.target instanceof Element) ||
      event.target.closest(interactiveSelector)
    )
      return;

    let direction: -1 | 1 | null = null;

    if (
      event.code === "ArrowDown" ||
      event.code === "ArrowRight" ||
      event.code === "PageDown" ||
      (event.code === "Space" && !event.shiftKey)
    ) {
      direction = 1;
    } else if (
      event.code === "ArrowUp" ||
      event.code === "ArrowLeft" ||
      event.code === "PageUp" ||
      (event.code === "Space" && event.shiftKey)
    ) {
      direction = -1;
    }

    if (!direction) return;

    event.preventDefault();
    handleIntent(direction, true);
  };

  savedScroll = storyTrigger.scroll();
  document.addEventListener("scroll", restoreScroll, { passive: false });
  document.addEventListener("keydown", handleKeydown);

  return () => {
    destroyed = true;
    transitionId += 1;
    window.cancelAnimationFrame(refreshFrame);
    document.removeEventListener("scroll", restoreScroll);
    document.removeEventListener("keydown", handleKeydown);
    observer.kill();
    scrollTween?.kill();
    playheadTween?.kill();
    storyTrigger.kill();
  };
};
