import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis momentum scrolling, driven by GSAP's ticker so ScrollTrigger reads
 * the same scroll position Lenis renders each frame. Lenis keeps native
 * scrolling (no transformed wrapper), so `position: fixed`, pins and
 * `getBoundingClientRect` measurements behave as without it.
 *
 * Wheel only: touch keeps the platform's own momentum (`syncTouch` off).
 * Skipped entirely for reduced-motion users.
 */
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  const lenis = new Lenis({ autoRaf: false, anchors: true });
  const raf = (time: number) => lenis.raf(time * 1000);

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(raf);
  // Lenis already eases; GSAP's lag smoothing would add a catch-up jump.
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(raf);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
});
