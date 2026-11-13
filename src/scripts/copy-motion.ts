import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Where a fade runs: `id`, `trigger`, `start`, `end`, `endTrigger`, …
 * Scrubbed by default; `scrub: false` instead plays the fade on its own
 * clock when `start` is crossed and reverses it when scrolled back past.
 */
type FadeTrigger = Omit<
  ScrollTrigger.Vars,
  "scrub" | "invalidateOnRefresh" | "toggleActions"
> & { scrub?: false };

/** ScrollTrigger + tween timing for a scrubbed or played fade. */
function fadeTiming({ scrub, ...trigger }: FadeTrigger) {
  const played = scrub === false;
  return {
    ease: played ? "power1.inOut" : "none",
    stagger: played ? 0.04 : 0.05,
    duration: played ? 0.4 : 1,
    scrollTrigger: {
      ...trigger,
      ...(played
        ? { toggleActions: "play none none reverse" }
        : { scrub: true }),
      invalidateOnRefresh: true,
      // markers: import.meta.env.DEV,
    },
  };
}

/**
 * Word-by-word fade for a copy element (scrubbed unless `scrub: false`). `in` fades words up from
 * the start of the line; `out` fades them down from the end. Either can be
 * omitted. Call inside the section's `gsap.context` so `ctx.revert()`
 * cleans up the split and both tweens.
 *
 * The two tweens stay independent (not nested in a timeline): each has its
 * own ScrollTrigger, and GSAP advises against ScrollTriggers on children of
 * a timeline. With `type: "words"` SplitText never re-splits, so `onSplit`
 * has nothing to hand back.
 */
export function wordFade(
  el: HTMLElement,
  { in: fadeIn, out: fadeOut }: { in?: FadeTrigger; out?: FadeTrigger },
) {
  SplitText.create(el, {
    type: "words",
    autoSplit: true,
    onSplit(self) {
      if (fadeIn) {
        gsap.set(self.words, { autoAlpha: 0 });
        const { stagger, ...timing } = fadeTiming(fadeIn);
        gsap.to(self.words, {
          ...timing,
          autoAlpha: 1,
          stagger: { each: stagger, from: "start" },
        });
      }

      if (fadeOut) {
        // Explicit 1 → 0: a plain `to` records its start on first render,
        // which captures a half-faded word if the fade-in is still running.
        const { stagger, ...timing } = fadeTiming(fadeOut);
        gsap.fromTo(
          self.words,
          { autoAlpha: 1 },
          {
            ...timing,
            autoAlpha: 0,
            immediateRender: false,
            stagger: { each: stagger, from: "end" },
          },
        );
      }
    },
  });
}

/** Pin a copy element in place over a scroll range without adding spacing. */
export function pinCopy(
  el: HTMLElement,
  vars: Omit<ScrollTrigger.Vars, "pin" | "pinSpacing" | "invalidateOnRefresh">,
) {
  return ScrollTrigger.create({
    ...vars,
    pin: el,
    pinSpacing: false,
    invalidateOnRefresh: true,
    // markers: import.meta.env.DEV,
  });
}
