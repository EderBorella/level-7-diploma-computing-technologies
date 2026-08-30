import { useState, type FormEvent } from 'react';
import { Button, Checkbox, Heading, Select, Text, TextInput, Textarea } from '../../atoms';
import { DataPair, FormField } from '../../molecules';
import { useFidelity } from '../../../fidelity/fidelityContext';
import type { Supplier } from '../../../types/domain';
import styles from './ConsignmentForm.module.css';

export type ConsignmentFormValues = {
  pickupDate: string;
  pickupWindow: string;
  consignmentCount: number;
  totalWeightKg: number;
  goods: string;
  tailLift: boolean;
  palletTruck: boolean;
};

export type ConsignmentFormProps = {
  /** Whose goods are being collected. Their address is the collection address. */
  supplier: Supplier;
  onSubmit: (values: ConsignmentFormValues) => void;
  onCancel?: () => void;
  headingLevel?: 2 | 3;
  className?: string;
};

const WINDOWS = [
  { value: 'morning', label: 'Morning, 08:00 to 12:00' },
  { value: 'afternoon', label: 'Afternoon, 12:00 to 17:00' },
  { value: 'either', label: 'Either, whenever a van is nearby' },
];

const INITIAL: ConsignmentFormValues = {
  pickupDate: '2026-08-31',
  pickupWindow: 'morning',
  consignmentCount: 1,
  totalWeightKg: 25,
  goods: '',
  tailLift: false,
  palletTruck: false,
};

/**
 * A supplier booking a bulk collection.
 *
 * The collection address is shown rather than asked for: it is the account's
 * own address, and retyping it is how the wrong one gets on the run sheet.
 * The handling questions are tick boxes because they change which vehicle is
 * sent, and the planner needs them answered before the van leaves.
 */
export function ConsignmentForm({
  supplier,
  onSubmit,
  onCancel,
  headingLevel = 2,
  className,
}: ConsignmentFormProps) {
  const { copy } = useFidelity();
  const [values, setValues] = useState<ConsignmentFormValues>(INITIAL);

  const set = (patch: Partial<ConsignmentFormValues>) =>
    setValues(current => ({ ...current, ...patch }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(values);
  };

  return (
    <form className={[styles.form, className].filter(Boolean).join(' ')} onSubmit={submit}>
      <Heading level={headingLevel} size="xl">
        Schedule a bulk pickup
      </Heading>
      <Text as="p" tone="muted">
        Tell us when the goods will be ready and what is being collected, and we will
        put a vehicle against it.
      </Text>

      <dl className={styles.account}>
        <DataPair term="Account">{`${copy(supplier.name)}, ${supplier.account}`}</DataPair>
        <DataPair term="Collection address" mono>
          {`${copy(supplier.address.line1)}, ${supplier.address.town} ${supplier.address.postcode}`}
        </DataPair>
      </dl>

      <div className={styles.pair}>
        <TextInput
          id="consignment-date"
          label="Pickup date"
          type="date"
          required
          hint="Shown as DD/MM/YYYY once the request is in."
          value={values.pickupDate}
          onChange={event => set({ pickupDate: event.target.value })}
        />
        <Select
          id="consignment-window"
          label="Pickup window"
          hint="When the goods will be ready for collection."
          required
          value={values.pickupWindow}
          options={WINDOWS}
          onChange={event => set({ pickupWindow: event.target.value })}
        />
      </div>

      <div className={styles.pair}>
        <TextInput
          id="consignment-count"
          label="Number of consignments"
          hint="How many separate items are going out."
          type="number"
          min={1}
          max={200}
          required
          value={values.consignmentCount}
          onChange={event => set({ consignmentCount: Number(event.target.value) })}
        />
        <TextInput
          id="consignment-weight"
          label="Total weight in kilogrammes"
          type="number"
          min={1}
          max={7500}
          required
          hint="An estimate is fine. It decides which vehicle is sent."
          value={values.totalWeightKg}
          onChange={event => set({ totalWeightKg: Number(event.target.value) })}
        />
      </div>

      <Textarea
        id="consignment-goods"
        label="What is being collected"
        hint="A line the driver can recognise the load by."
        rows={3}
        value={values.goods}
        onChange={event => set({ goods: event.target.value })}
      />

      <FormField id="consignment-handling" label="Handling needed at the pickup" variant="group">
        <div className={styles.handling}>
          <Checkbox
            id="consignment-tail-lift"
            label="Tail lift needed"
            hint="No loading bay or forklift on site."
            checked={values.tailLift}
            onChange={event => set({ tailLift: event.target.checked })}
          />
          <Checkbox
            id="consignment-pallet-truck"
            label="Pallet truck needed"
            hint="Goods are on pallets and must be moved to the vehicle."
            checked={values.palletTruck}
            onChange={event => set({ palletTruck: event.target.checked })}
          />
        </div>
      </FormField>

      <div className={styles.actions}>
        <Button type="submit" icon="van">
          Submit pickup request
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
