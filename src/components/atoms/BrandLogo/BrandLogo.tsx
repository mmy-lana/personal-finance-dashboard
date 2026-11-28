export interface BrandLogoProps {
  /** Hides the wordmark, leaving the stamped monogram (collapsed rail, drawers). */
  withWordmark?: boolean;
}

/**
 * FinFlow brand lockup: a stamped monogram and a serif wordmark.
 *
 * The mark is a printed stamp rather than a gradient app icon — one ink, one
 * letter, square corners — and both parts take their size from the type scale, so
 * the lockup adds no steps to it. Colours come from CSS classes, so the same
 * component reads correctly on the light header and inside the ink rail.
 */
export function BrandLogo({ withWordmark = true }: BrandLogoProps) {
  return (
    <span className="ff-brand">
      <span aria-hidden="true" className="ff-brand-mark">
        F
      </span>
      {withWordmark ? <span className="ff-brand-word">FinFlow</span> : null}
    </span>
  );
}
