import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '../../atoms';
import type { IconName } from '../../atoms';
import styles from './Tabs.module.css';

export type TabItem = {
  /** Stable identifier, used for the tab and panel wiring. */
  id: string;
  /** The visible wording. */
  label: string;
  /** Decorative glyph shown before the label. */
  icon?: IconName;
  /** What the panel shows when this tab is chosen. */
  content: ReactNode;
};

export type TabsProps = {
  tabs: TabItem[];
  /** Accessible name for the tab strip. */
  label: string;
  /** The open tab. Leave unset to let the component look after it. */
  value?: string;
  /** Called with the id of the newly opened tab. */
  onChange?: (id: string) => void;
  /** The tab open on first render when the component looks after itself. */
  defaultValue?: string;
  className?: string;
};

/**
 * A set of panels sharing one space. Only the open tab is in the tab order -
 * arrow keys move between the tabs themselves, which is what a screen reader
 * user is told to expect once they land on a tab strip.
 */
export function Tabs({ tabs, label, value, onChange, defaultValue, className }: TabsProps) {
  const baseId = useId();
  const [internal, setInternal] = useState(defaultValue ?? tabs[0]?.id);
  const active = value ?? internal;
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onChange?.(id);
  };

  const focusTab = (id: string) => {
    select(id);
    refs.current[id]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = tabs.findIndex(tab => tab.id === active);
    if (index < 0) return;

    let next: number | undefined;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;

    if (next === undefined) return;
    event.preventDefault();
    focusTab(tabs[next].id);
  };

  const activeTab = tabs.find(tab => tab.id === active);

  return (
    <div className={[styles.tabs, className].filter(Boolean).join(' ')}>
      <div className={styles.tablist} role="tablist" aria-label={label}>
        {tabs.map(tab => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-controls={`${baseId}-panel-${tab.id}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              ref={node => {
                refs.current[tab.id] = node;
              }}
              className={[styles.tab, selected ? styles.selected : undefined]
                .filter(Boolean)
                .join(' ')}
              onClick={() => select(tab.id)}
              onKeyDown={onKeyDown}
            >
              {tab.icon ? <Icon name={tab.icon} size="sm" /> : null}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      {activeTab ? (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeTab.id}`}
          aria-labelledby={`${baseId}-tab-${activeTab.id}`}
          tabIndex={0}
          className={styles.panel}
        >
          {activeTab.content}
        </div>
      ) : null}
    </div>
  );
}
