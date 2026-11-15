/** Every receiptory animation runs only while this matches. */
export const MOTION = "(prefers-reduced-motion: no-preference)";

/**
 * Sidelong layout: copy in columns beside the receipt. Mirrors the
 * `sidelong` custom variant in global.css; keep the two in sync.
 */
export const SIDELONG = `${MOTION} and (orientation: landscape)`;
