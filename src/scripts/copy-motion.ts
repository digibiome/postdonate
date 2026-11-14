import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Where a fade runs: `id`, `trigger`, `start`, `end`, `endTrigger`, …
 * Scrubbed by default; `scrub: false` instead plays the fade on its own
 * clock when `start` is crossed (`end` is ignored) and reverses it when
 * scrolled back past.
 */
type FadeTrigger = Omit<
  ScrollTrigger.Vars,
  "scrub" | "invalidateOnRefresh" | "toggleActions"
> & { scrub?: false };

/**
 * Word-by-word fade for a copy element. `in` fades words up from the start
 * of the line; `out` fades them down from the end. Either can be omitted.
 * Both sides are scrubbed, or both played (`scrub: false`); mixing them
 * throws, because the two would fight over the same words (issue #24).
 * Call inside the section's `gsap.context` so `ctx.revert()` cleans up the
 * split, the tweens and their ScrollTriggers.
 *
 * With `type: "words"` SplitText never re-splits, so `onSplit` has nothing
 * to hand back.
 */
export function wordFade(
  el: HTMLElement,
  { in: fadeIn, out: fadeOut }: { in?: FadeTrigger; out?: FadeTrigger },
) {
  const sides = [fadeIn, fadeOut].filter((side) => side !== undefined);
  const played = sides.some((side) => side.scrub === false);
  if (played && !sides.every((side) => side.scrub === false)) {
    throw new Error(
      "wordFade: `in` and `out` must both be scrubbed or both be played (scrub: false)",
    );
  }

  SplitText.create(el, {
    type: "words",
    autoSplit: true,
    onSplit(self) {
      if (played) playedFade(self.words, fadeIn, fadeOut);
      else scrubbedFade(self.words, fadeIn, fadeOut);
    },
  });
}

/**
 * Two independent scrubbed tweens (not nested in a timeline): each has its
 * own ScrollTrigger, and GSAP advises against ScrollTriggers on children of
 * a timeline. Both follow scroll, so neither can leave a stale value.
 */
function scrubbedFade(
  words: Element[],
  fadeIn: FadeTrigger | undefined,
  fadeOut: FadeTrigger | undefined,
) {
  const timing = (trigger: FadeTrigger) => ({
    ease: "none",
    duration: 1,
    scrollTrigger: {
      ...trigger,
      scrub: true,
      invalidateOnRefresh: true,
      // markers: import.meta.env.DEV,
    },
  });

  if (fadeIn) {
    gsap.set(words, { autoAlpha: 0 });
    gsap.to(words, {
      ...timing(fadeIn),
      autoAlpha: 1,
      stagger: { each: 0.05, from: "start" },
    });
  }

  if (fadeOut) {
    // Explicit 1 → 0: a plain `to` records its start on first render,
    // which captures a half-faded word if the fade-in is still running.
    gsap.fromTo(
      words,
      { autoAlpha: 1 },
      {
        ...timing(fadeOut),
        autoAlpha: 0,
        immediateRender: false,
        stagger: { each: 0.05, from: "end" },
      },
    );
  }
}

/**
 * Both fades as one paused timeline, so a single playhead is the only
 * writer of the words' opacity. Each side's `start` is a cue; crossing it
 * plays the timeline to that side's end (crossing back plays it back).
 * The target is worked out from scroll position, not from which callback
 * fired last, so jumps (Home, End, reload, refresh) land on the state a
 * slow scroll would leave. Crossing two cues at once, or syncing before
 * load or after a refresh, snaps instead of playing.
 */
function playedFade(
  words: Element[],
  fadeIn: FadeTrigger | undefined,
  fadeOut: FadeTrigger | undefined,
) {
  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: "power1.inOut", duration: 0.4 },
  });
  const cues: { time: number; st: ScrollTrigger }[] = [];
  let playing: gsap.core.Tween | undefined;
  /** Cue index at the previous sync (0 = before all cues). */
  let lastIndex = 0;
  // ScrollTrigger runs callbacks inside the section's context, which would
  // keep every `tweenTo` forever; create them outside it (`onKill` and the
  // next sync kill the live one).
  const outside = gsap.context();

  /** Number of cues whose start the current scroll is past. */
  const targetIndex = () =>
    cues.filter(({ st }) => st.scroll() > st.start).length;
  const timeAt = (index: number) => (index ? cues[index - 1].time : 0);

  function sync(snap = document.readyState !== "complete") {
    const index = targetIndex();
    const jumped = Math.abs(index - lastIndex) > 1;
    lastIndex = index;
    playing?.kill();
    playing = undefined;

    // Crossing two cues in one update is a jump (Home, End, PageUp, …).
    if (snap || jumped) {
      tl.time(timeAt(index));
      return;
    }

    if (tl.time() !== timeAt(index)) {
      outside.ignore(() => {
        playing = tl.tweenTo(timeAt(index));
      });
    }
  }

  const cue = (trigger: FadeTrigger) =>
    ScrollTrigger.create({
      ...trigger,
      // Only `start` matters: `end: "max"` keeps the trigger toggling
      // there and nowhere else.
      endTrigger: undefined,
      end: "max",
      invalidateOnRefresh: true,
      onToggle: () => sync(),
      onRefresh: () => sync(true),
      onKill: () => playing?.kill(),
      // markers: import.meta.env.DEV,
    });

  if (fadeIn) {
    // fromTo renders its start immediately, so the words start hidden.
    tl.fromTo(
      words,
      { autoAlpha: 0 },
      { autoAlpha: 1, stagger: { each: 0.04, from: "start" } },
    );
    cues.push({ time: tl.duration(), st: cue(fadeIn) });
  }

  if (fadeOut) {
    tl.fromTo(
      words,
      { autoAlpha: 1 },
      {
        autoAlpha: 0,
        immediateRender: false,
        stagger: { each: 0.04, from: "end" },
      },
    );
    cues.push({ time: tl.duration(), st: cue(fadeOut) });
  }

  sync(true);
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
