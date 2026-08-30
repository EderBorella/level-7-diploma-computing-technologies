import { useId } from 'react';
import { Icon } from '../../atoms';
import type { IconName } from '../../atoms';
import { useFidelity } from '../../../fidelity/fidelityContext';
import styles from './PresetGrid.module.css';

export type PresetOption<Value extends string = string> = {
  value: Value;
  /** The visible wording. Never rely on the icon alone. */
  label: string;
  /** Decorative glyph, shown above the label. */
  icon: IconName;
  /** Optional second line, a short clarification, not a paragraph. */
  description?: string;
  disabled?: boolean;
};

export type PresetGridProps<Value extends string = string> = {
  /** Accessible name for the set of choices. */
  label: string;
  options: PresetOption<Value>[];
  /** The chosen option, if any. */
  value?: Value;
  onSelect: (value: Value) => void;
  /** How many options sit side by side on a wide screen. */
  columns?: 1 | 2 | 3;
  /** Hide the visible heading when a surrounding FormField already shows one. */
  hideLabel?: boolean;
  className?: string;
  id?: string;
};

/**
 * The driver's replacement for a keyboard. Every option is a real button,
 * comfortably larger than the 48px minimum in both directions, carrying an
 * icon *and* a word. Tab reaches them in the order they are written, so the
 * whole set works by tap, by keyboard or by switch, no typing required.
 */
export function PresetGrid<Value extends string = string>({
  label,
  options,
  value,
  onSelect,
  columns = 2,
  hideLabel = false,
  className,
  id,
}: PresetGridProps<Value>) {
  const { copy } = useFidelity();
  const reactId = useId();
  const rootId = id ?? reactId;
  const labelId = `${rootId}-label`;
  const columnClass = [styles.cols1, styles.cols2, styles.cols3][columns - 1];

  return (
    <div className={[styles.wrapper, className].filter(Boolean).join(' ')} id={id}>
      {hideLabel ? null : (
        <span className={styles.label} id={labelId}>
          {label}
        </span>
      )}
      <div
        className={[styles.grid, columnClass].join(' ')}
        role="group"
        aria-label={hideLabel ? label : undefined}
        aria-labelledby={hideLabel ? undefined : labelId}
      >
        {options.map(option => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              className={[styles.option, selected ? styles.selected : undefined]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={selected}
              disabled={option.disabled}
              onClick={() => onSelect(option.value)}
            >
              <Icon name={option.icon} size="lg" />
              <span className={styles.optionLabel}>{option.label}</span>
              {option.description ? (
                <span className={styles.optionDescription}>{copy(option.description)}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
