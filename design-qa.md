# DonAid Verify design QA

## Source and implementation

- Source: the 13 supplied DonAid Verify Figma frames, rendered at 1366 × 768.
- Implementation: `http://localhost:4321/`, rendered at the same 1366 × 768 viewport.
- Full-state evidence: `/tmp/donaid-verify-comparison-passed.png`.
- Continuous receipt evidence: `/tmp/donaid-single-receipt-comparison.png`.
- Mid-expansion evidence: `/tmp/donaid-single-receipt-mid-expand.png`.
- Responsive evidence: `/tmp/donaid-verify-responsive.png`.
- Reduced-motion evidence: `/tmp/donaid-verify-reduced-fixed.png`.
- Keyboard-focus evidence: `/tmp/donaid-verify-contact-focus.png`.

## Comparison result

All 13 labelled states were compared side by side at the same viewport and
scroll state. The final pass matched the source composition for:

- Work Sans, Lustria, and Monaspace Argon typography.
- Brand blue, stone surfaces, receipt shape, QR treatment, scanner brackets,
  parcel tracker states, notification, and contact/footer states.
- State-specific content changes, including the delayed tracking ID and the
  black receipt QR becoming the blue scanner QR.
- The blob's position, rotation, scale, opacity, and clipping across the full
  sequence.

No P0, P1, or P2 mismatches remain. A native browser scrollbar may remain
visible depending on browser chrome; this is a P3 browser-level difference and
does not alter the page layout.

## Responsive and interaction checks

- Checked 1024, 1280, 1366, and 1536 px desktop widths.
- Confirmed `scrollWidth === innerWidth` at every tested width.
- Confirmed the first transition uses three full large viewports for its
  sequential exit/copy/question beats, while the remaining 11 transitions use
  one viewport each: 10752 px at a 768 px viewport and 9800 px at a 700 px
  viewport (`14 × innerHeight`, equivalent to `1400lvh`).
- Confirmed forward and reverse scrolling restore the correct copy, tracker
  dots, status labels, and blob state.
- Confirmed the Contact us link is keyboard focusable, has a visible focus
  ring, and resolves to
  `mailto:donaid@firas.works?subject=DonAid%20Verify%20pre-launch%20demonstration`.
- Forced the reduced-motion CSS branch during QA, confirmed the pinned story is
  hidden, and visually checked all four readable static groups. The force was
  removed after verification; the final branch is selected only by
  `prefers-reduced-motion: reduce`.
- Browser console: no warnings or errors.

## Iteration history

1. Corrected the cover receipt scale/position and made narrative layers
   explicitly positioned.
2. Removed the premature duplicate wordmark, delayed the tracking ID by one
   state, and separated the black receipt QR from the blue scanner treatment.
3. Tuned the blob route against all 13 frames and corrected reduced-motion
   typography leakage into the receipt and notification components.
4. Replaced the three frame-specific receipt copies with one persistent receipt.
   The same DOM node now moves from frames 1–4, expands to reveal the QR in
   frame 3, expands again for the tracking ID in frame 4, and collapses cleanly
   when scrolling in reverse.
5. Removed Tailwind's image-width clamp from the scanner overlay and centered
   the native 305 × 296 bracket geometry around the 260 × 260 QR. Verified
   symmetric clearances at both 1024 and 1366 px.
6. Expanded the opening transition into named beats. The hero headline clears
   first; “Imagine this:” then fades in place as the rounded-up lines rise in
   and the receipt passes above it at a faster parallax rate. “What’s after
   that?” stays gated until the rounded-up copy is fully visible.
7. Added a pulsing brand-blue marker beside the blue donation amount. It fades
   out at the same timeline position where the receipt line changes to black,
   and becomes a static dot under reduced motion.
8. Split all 37 authored narrative lines into stable animation units. Entrances
   now rise and fade with an eight-hundredths stagger; exits lift and fade with
   a seven-hundredths stagger. Receipt data, tracker statuses, and the semantic
   transcript remain unsplit.

final result: passed
