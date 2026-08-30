import { useState } from 'react';
import { Badge, Button, Heading, Text, VisuallyHidden } from '../../atoms';
import { EmptyState, SearchField } from '../../molecules';
import type { Driver, Vehicle } from '../../../types/domain';
import styles from './AssignDriverPanel.module.css';

export type AssignDriverPanelProps = {
  drivers: Driver[];
  /** Used to show which vehicle each driver is on today. */
  vehicles: Vehicle[];
  /** The order being assigned, shown so the planner knows what they are placing. */
  orderReference?: string;
  /** The driver already on the job, if there is one. */
  assignedDriverId?: string;
  onAssign: (driverId: string) => void;
  /**
   * The daily driving limit in hours. Nine is the standard EU and GB limit for
   * a goods vehicle driver, which is why it is the default.
   */
  dailyLimitHours?: number;
  headingLevel?: 2 | 3;
  className?: string;
};

/**
 * The list a planner picks a driver from.
 *
 * Hours already worked today are shown against the daily limit on every row,
 * because a planner cannot be expected to hold twelve running totals in their
 * head. A driver at or over the limit is flagged and the row explains why -
 * the panel warns rather than silently hiding people, since the decision is
 * the planner's to make and to be accountable for.
 */
export function AssignDriverPanel({
  drivers,
  vehicles,
  orderReference,
  assignedDriverId,
  onAssign,
  dailyLimitHours = 9,
  headingLevel = 2,
  className,
}: AssignDriverPanelProps) {
  const [query, setQuery] = useState('');

  const registrationOf = (vehicleId: string) =>
    vehicles.find(vehicle => vehicle.id === vehicleId)?.registration ?? 'Not allocated';

  const needle = query.trim().toLowerCase();
  const shown = needle
    ? drivers.filter(driver => driver.name.toLowerCase().includes(needle))
    : drivers;

  return (
    <section className={[styles.panel, className].filter(Boolean).join(' ')}>
      <Heading level={headingLevel} size="xl">
        {orderReference ? `Assign a driver to ${orderReference}` : 'Assign a driver'}
      </Heading>

      <Text as="p" size="sm" tone="muted">
        {`Hours are shown against the ${dailyLimitHours} hour daily driving limit.`}
      </Text>

      <SearchField
        id="assign-driver-search"
        label="Search drivers by name"
        value={query}
        onValueChange={setQuery}
        onSearch={setQuery}
        buttonLabel="Search"
      />

      {shown.length === 0 ? (
        <EmptyState
          icon="users"
          title="No drivers match that name"
          description="Clear the search box to see everyone who is on shift today."
        />
      ) : (
        <ul className={styles.list}>
          {shown.map(driver => {
            const atLimit = driver.hoursToday >= dailyLimitHours;
            const remaining = Math.max(0, dailyLimitHours - driver.hoursToday);
            const assigned = driver.id === assignedDriverId;

            return (
              <li key={driver.id} className={styles.driver}>
                <span className={styles.detail}>
                  <Text as="span" weight="medium">
                    {driver.name}
                  </Text>
                  <Text as="span" size="sm" tone="muted" mono>
                    {`${registrationOf(driver.vehicleId)}, ${driver.phone}`}
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {`${driver.hoursToday} of ${dailyLimitHours} hours worked today, ${remaining} left`}
                  </Text>
                </span>

                <span className={styles.state}>
                  {atLimit ? (
                    <Badge tone="warning" icon="warning">
                      At the daily limit
                    </Badge>
                  ) : (
                    <Badge tone="success" icon="clock">
                      {`${remaining} hours left`}
                    </Badge>
                  )}
                  {assigned ? (
                    <Badge tone="info" icon="tick">
                      Currently assigned
                    </Badge>
                  ) : null}
                </span>

                <Button
                  variant={assigned ? 'secondary' : 'primary'}
                  icon="van"
                  className={styles.assign}
                  onClick={() => onAssign(driver.id)}
                >
                  {assigned ? 'Keep assigned' : 'Assign'}
                  <VisuallyHidden>{` ${driver.name}`}</VisuallyHidden>
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
