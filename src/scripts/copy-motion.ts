import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Where a fade runs: `id`, `trigger`, `start`, `end`, `endTrigger`, … */
type FadeTrigger = Omit<ScrollTrigger.Vars, "scrub" | "invalidateOnRefresh">;

/**
 * Scrubbed word-by-word fade for a copy element. `in` fades words up from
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
        gsap.to(self.words, {
          autoAlpha: 1,
          ease: "none",
          stagger: { each: 0.05, from: "start" },
          duration: 1,
          scrollTrigger: {
            ...fadeIn,
            scrub: true,
            invalidateOnRefresh: true,
            // markers: import.meta.env.DEV,
          },
        });
      }

      if (fadeOut) {
        gsap.to(self.words, {
          autoAlpha: 0,
          ease: "none",
          stagger: { each: 0.05, from: "end" },
          duration: 1,
          scrollTrigger: {
            ...fadeOut,
            scrub: true,
            invalidateOnRefresh: true,
            // markers: import.meta.env.DEV,
          },
        });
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
