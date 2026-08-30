import { useState, type FormEvent } from 'react';
import { Button, TextInput } from '../../atoms';
import styles from './SearchField.module.css';

export type SearchFieldProps = {
  /** Ties the label to the input. */
  id: string;
  /** Required and visible. A placeholder is not a label. */
  label: string;
  /** Says what can be searched for. */
  hint?: string;
  /** Controlled value. Leave unset to let the component look after it. */
  value?: string;
  /** Called on every keystroke when the value is controlled. */
  onValueChange?: (value: string) => void;
  /** Called when the search is submitted, by button or by Enter. */
  onSearch: (value: string) => void;
  /** Wording on the submit button. */
  buttonLabel?: string;
  placeholder?: string;
  className?: string;
};

/**
 * A label, a field and a submit button inside a search landmark. Submitting
 * with Enter and pressing the button do the same thing, so nobody has to
 * guess which the form expects.
 *
 * The landmark is deliberately left unnamed. Naming it after the field
 * repeated the same accessible name twice over, "Search orders" on the
 * region and "Search orders" on the box inside it, which makes the two
 * indistinguishable to anyone listing what is on the page. The visible label
 * on the field is the name, and `role="search"` says what the region is.
 */
export function SearchField({
  id,
  label,
  hint,
  value,
  onValueChange,
  onSearch,
  buttonLabel = 'Search',
  placeholder,
  className,
}: SearchFieldProps) {
  const [internal, setInternal] = useState('');
  const current = value ?? internal;

  const update = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(current);
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className={[styles.search, className].filter(Boolean).join(' ')}
    >
      <TextInput
        id={id}
        label={label}
        hint={hint}
        type="search"
        value={current}
        placeholder={placeholder}
        onChange={event => update(event.target.value)}
        className={styles.field}
      />
      <Button type="submit" icon="search" className={styles.submit}>
        {buttonLabel}
      </Button>
    </form>
  );
}
