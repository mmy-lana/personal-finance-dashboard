import { WalletFilled } from '@ant-design/icons';

import { BRAND } from '@/lib/theme';

export interface BrandLogoProps {
  /** Shows the "FinFlow" wordmark next to the mark. */
  withWordmark?: boolean;
  /** Pixel size of the logo mark. */
  size?: number;
}

const LOGO_MARK_GRADIENT = `linear-gradient(135deg, ${BRAND.primary} 0%, #3B82F6 55%, ${BRAND.accent} 100%)`;

/** FinFlow brand mark + optional wordmark. Pure presentational atom. */
export function BrandLogo({ withWordmark = true, size = 36 }: BrandLogoProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        minWidth: 0,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.31),
          background: LOGO_MARK_GRADIENT,
          boxShadow: '0 4px 12px rgba(11, 95, 255, 0.28)',
          flexShrink: 0,
        }}
      >
        <WalletFilled style={{ color: '#FFFFFF', fontSize: size * 0.52 }} />
      </span>
      {withWordmark ? (
        <span
          style={{
            fontFamily: 'inherit',
            fontSize: Math.round(size * 0.53),
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: BRAND.ink,
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }}
        >
          Fin
          <span style={{ color: BRAND.primary }}>Flow</span>
        </span>
      ) : null}
    </div>
  );
}
