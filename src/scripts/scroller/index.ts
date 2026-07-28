import { gsap, ScrollTrigger, SplitText } from "./gsap";
import { createTimeline } from "./timeline";

document
  .querySelectorAll<HTMLElement>("[data-scroller]")
  .forEach((scroller) => {
    if (scroller.dataset.initialized === "true") return;
    scroller.dataset.initialized = "true";

    const scrollArea =
      scroller.querySelector<HTMLElement>("[data-scroll-area]");
    const stage = scroller.querySelector<HTMLElement>("[data-stage]");

    if (!scrollArea || !stage) return;

    const desktopMedia = gsap.matchMedia();

    desktopMedia.add(
      "(min-width: 64rem) and (prefers-reduced-motion: no-preference)",
      () => {
        let active = true;
        let cleanupTimeline: (() => void) | undefined;

        const context = gsap.context(() => {
          gsap.utils
            .toArray<HTMLElement>("[data-animate-lines]", stage)
            .forEach((container) => {
              SplitText.create(container, {
                type: "lines",
                linesClass: "story-line block will-change-[transform,opacity]",
                tag: "span",
              });
            });

          cleanupTimeline = createTimeline(scrollArea, stage);

          void document.fonts.ready
            .then(() =>
              Promise.allSettled(
                gsap.utils
                  .toArray<HTMLImageElement>("img", stage)
                  .map((image) => image.decode()),
              ),
            )
            .then(() => {
              if (active) ScrollTrigger.refresh();
            });
        }, stage);

        return () => {
          active = false;
          cleanupTimeline?.();
          context.revert();
        };
      },
    );

    window.addEventListener("pagehide", () => desktopMedia.revert(), {
      once: true,
    });
  });
