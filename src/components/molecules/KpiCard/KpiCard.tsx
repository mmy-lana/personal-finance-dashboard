'use client';

import { useFinance } from '@/state/finance/FinanceContext';
import type { KpiCardProps } from './KpiCard.types';

const FLAT_EPSILON = 0.0005;
const PERCENT = 100;

interface DeltaView {
  className: string;
  arrow: string;
  label: string;
}

/**
 * Turns a signed ratio into the printed delta: arrow, colour and value.
 *
 * A relative change reads as a percentage; a change between two rates reads as
 * points, because "savings rate +2.0%" would be ambiguous about its own base.
 */
function describeDelta(delta: number, upIsGood: boolean, unit: 'percent' | 'points'): DeltaView {
  const flat = Math.abs(delta) < FLAT_EPSILON;
  const improving = delta > 0 === upIsGood;
  const className = flat ? 'ff-delta ff-delta-flat' : improving ? 'ff-delta ff-delta-up' : 'ff-delta ff-delta-down';
  const arrow = flat ? '–' : delta > 0 ? '▲' : '▼';
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : '';
  const magnitude = `${sign}${Math.abs(delta * PERCENT).toFixed(1)}`;
  return { className, arrow, label: unit === 'points' ? `${magnitude} pts` : `${magnitude}%` };
}

/**
 * One field of a statement band: small-caps label, serif figure, and the movement
 * that produced it.
 *
 * The field draws no card of its own — the band around it owns the surface, the
 * hairlines and the radius — so four metrics read as one line of a document
 * instead of four competing tiles. There is no icon chip and no progress dial: an
 * icon that repeats the label is decoration, and the only measure a money figure
 * needs is a thin rule under it.
 */
export function KpiCard({
  title,
  value,
  format = 'currency',
  decimals = 2,
  delta,
  upIsGood = true,
  deltaUnit = 'percent',
  deltaNote = 'vs prior month',
  measure,
  measureLabel,
  footer,
}: KpiCardProps) {
  const { formatCurrency } = useFinance();
  const isPercent = format === 'percent';

  const figure = isPercent
    ? `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value * PERCENT).toFixed(1)}%`
    : formatCurrency(value, decimals);

  const deltaView = delta === undefined ? null : describeDelta(delta, upIsGood, deltaUnit);
  const measureWidth = measure === undefined ? null : `${Math.max(0, Math.min(1, measure)) * PERCENT}%`;

  return (
    <div className="ff-band-field">
      <p className="ff-label">
        <span>{title}</span>
      </p>

      <p className="ff-figure">{figure}</p>

      {deltaView ? (
        <p className={deltaView.className}>
          <span aria-hidden="true">{deltaView.arrow}</span>
          {deltaView.label}
          <span className="ff-note">{deltaNote}</span>
        </p>
      ) : null}

      {measureWidth !== null ? (
        <>
          <span
            className="ff-measure"
            role="img"
            aria-label={measureLabel ?? `${Math.round((measure ?? 0) * PERCENT)} percent`}
          >
            <span className="ff-measure-fill" style={{ width: measureWidth }} />
          </span>
          {measureLabel ? <p className="ff-note">{measureLabel}</p> : null}
        </>
      ) : null}

      {footer ? <p className="ff-note">{footer}</p> : null}
    </div>
  );
}
