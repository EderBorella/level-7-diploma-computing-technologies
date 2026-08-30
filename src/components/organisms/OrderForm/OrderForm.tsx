import { useState, type FormEvent } from 'react';
import { Button, Heading, Select, Text, TextInput, Textarea } from '../../atoms';
import { FormField } from '../../molecules';
import type { Address, Customer, Order, Supplier } from '../../../types/domain';
import styles from './OrderForm.module.css';

export type OrderFormValues = {
  customerId: string;
  supplierId: string;
  collection: Address;
  delivery: Address;
  parcelCount: number;
  description: string;
  dueAt: string;
};

export type OrderFormProps = {
  /** `create` books new work; `amend` edits work that already exists. */
  mode?: 'create' | 'amend';
  customers: Customer[];
  suppliers: Supplier[];
  /**
   * Seeds the form's opening values, in either mode.
   *
   * In `amend` mode this is the order being edited. In `create` mode it is
   * optional and acts as a template: the customer booking screen passes a
   * synthetic order so the collection address opens pre-filled with the
   * account's own. Only the initial state is read from it, once the form is
   * mounted the values are its own, so later changes to this prop are not
   * picked up.
   */
  order?: Order;
  onSubmit: (values: OrderFormValues) => void;
  onCancel?: () => void;
  /** Overrides the wording on the submit button. */
  submitLabel?: string;
  className?: string;
};

const EMPTY_ADDRESS: Address = { line1: '', town: '', postcode: '' };

function initialValues(order: Order | undefined): OrderFormValues {
  return {
    customerId: order?.customerId ?? '',
    supplierId: order?.supplierId ?? '',
    collection: order ? { ...order.collection } : { ...EMPTY_ADDRESS },
    delivery: order ? { ...order.delivery } : { ...EMPTY_ADDRESS },
    parcelCount: order?.parcels.length ?? 1,
    description: order?.parcels[0]?.description ?? '',
    dueAt: order?.dueAt.slice(0, 10) ?? '2026-08-31',
  };
}

/**
 * One form for booking work and for amending it. The two ask for the same
 * facts, so they are the same form, only the heading and the submit wording
 * change. Every field carries a visible label; nothing here leans on a
 * placeholder to say what it wants.
 */
export function OrderForm({
  mode = 'create',
  customers,
  suppliers,
  order,
  onSubmit,
  onCancel,
  submitLabel,
  className,
}: OrderFormProps) {
  const [values, setValues] = useState<OrderFormValues>(() => initialValues(order));

  const set = (patch: Partial<OrderFormValues>) =>
    setValues(current => ({ ...current, ...patch }));

  const setAddress = (
    which: 'collection' | 'delivery',
    part: keyof Address,
    value: string,
  ) => setValues(current => ({ ...current, [which]: { ...current[which], [part]: value } }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(values);
  };

  const heading = mode === 'create' ? 'New booking' : 'Amend this booking';
  const action = submitLabel ?? (mode === 'create' ? 'Create booking' : 'Save changes');

  return (
    <form className={[styles.form, className].filter(Boolean).join(' ')} onSubmit={submit}>
      <Heading level={2} size="xl">
        {heading}
      </Heading>
      <Text as="p" tone="muted">
        Fields marked with an asterisk are needed before the booking can be taken.
      </Text>

      <div className={styles.pair}>
        <Select
          id="order-customer"
          label="Customer"
          required
          hint="The account the booking is raised against."
          placeholder="Choose a customer"
          value={values.customerId}
          options={customers.map(customer => ({ value: customer.id, label: customer.name }))}
          onChange={event => set({ customerId: event.target.value })}
        />
        <Select
          id="order-supplier"
          label="Collecting from supplier"
          hint="Leave this as it is to collect from the depot."
          placeholder="Collect from the depot"
          value={values.supplierId}
          options={suppliers.map(supplier => ({ value: supplier.id, label: supplier.name }))}
          onChange={event => set({ supplierId: event.target.value })}
        />
      </div>

      <FormField id="order-collection" label="Collection address" variant="group">
        <div className={styles.address}>
          <TextInput
            id="order-collection-line1"
            label="Collection street address"
            value={values.collection.line1}
            onChange={event => setAddress('collection', 'line1', event.target.value)}
          />
          <TextInput
            id="order-collection-town"
            label="Collection town"
            value={values.collection.town}
            onChange={event => setAddress('collection', 'town', event.target.value)}
          />
          <TextInput
            id="order-collection-postcode"
            label="Collection postcode"
            value={values.collection.postcode}
            onChange={event => setAddress('collection', 'postcode', event.target.value)}
          />
        </div>
      </FormField>

      <FormField id="order-delivery" label="Delivery address" variant="group">
        <div className={styles.address}>
          <TextInput
            id="order-delivery-line1"
            label="Delivery street address"
            value={values.delivery.line1}
            onChange={event => setAddress('delivery', 'line1', event.target.value)}
          />
          <TextInput
            id="order-delivery-town"
            label="Delivery town"
            value={values.delivery.town}
            onChange={event => setAddress('delivery', 'town', event.target.value)}
          />
          <TextInput
            id="order-delivery-postcode"
            label="Delivery postcode"
            value={values.delivery.postcode}
            onChange={event => setAddress('delivery', 'postcode', event.target.value)}
          />
        </div>
      </FormField>

      <div className={styles.pair}>
        <TextInput
          id="order-parcels"
          label="Number of parcels"
          type="number"
          hint="Between 1 and 20 in one booking."
          min={1}
          max={20}
          value={values.parcelCount}
          onChange={event => set({ parcelCount: Number(event.target.value) })}
        />
        <TextInput
          id="order-due"
          label="Due date"
          type="date"
          hint="Shown as DD/MM/YYYY once the booking is saved."
          value={values.dueAt}
          onChange={event => set({ dueAt: event.target.value })}
        />
      </div>

      <Textarea
        id="order-description"
        label="What is being sent"
        hint="A line the driver can recognise the load by."
        rows={3}
        value={values.description}
        onChange={event => set({ description: event.target.value })}
      />

      <div className={styles.actions}>
        <Button type="submit" icon={mode === 'create' ? 'plus' : 'tick'}>
          {action}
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
