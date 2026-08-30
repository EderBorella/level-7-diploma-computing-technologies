import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Button,
  Heading,
  PlaceholderBox,
  Select,
  StatusPill,
  Text,
  VisuallyHidden,
} from '../../../atoms';
import { Alert, DataPair, EmptyState } from '../../../molecules';
import type { Order, Parcel } from '../../../../types/domain';
import { formatDue } from '../../../../lib/dates';
import { parcelCount, useSupplierScope } from '../supplierScope';
import styles from './Labels.module.css';

/** One label: the parcel, and the consignment it belongs to. */
type LabelEntry = { parcel: Parcel; order: Order };

/**
 * Shipping labels (UR-02 / SR-02).
 *
 * One label per parcel, each carrying its own unique reference, the
 * consignment reference with the parcel's number on the end, so two parcels
 * from the same collection can never be confused on the van.
 *
 * Downloading is deliberately inert. This is a prototype for reviewing the
 * interface, not a label engine, and pretending otherwise would mislead
 * whoever is looking at it: the notice above the labels says so, the button
 * repeats it, and pressing it confirms in words that no file was produced.
 */
export function Labels() {
  const { state, supplier, orders } = useSupplierScope();
  const [params, setParams] = useSearchParams();
  const [requested, setRequested] = useState<number | null>(null);

  if (!supplier) {
    return (
      <div className={styles.page}>
        <Heading level={1}>Labels</Heading>
        <Alert tone="warning" title="This account is not linked to a supplier" headingLevel={2}>
          <Text as="p">
            Labels are only ever produced for the account that raised the consignment, and the
            account you are signed in with is not linked to a supplier record. Sign in as a
            supplier contact, or ask an administrator to link the account.
          </Text>
        </Alert>
      </div>
    );
  }

  const requestedId = params.get('consignment') ?? 'all';
  const selectedId = orders.some(order => order.id === requestedId) ? requestedId : 'all';
  const selected = selectedId === 'all' ? orders : orders.filter(o => o.id === selectedId);

  const labels: LabelEntry[] = selected.flatMap(order =>
    order.parcels.map(parcel => ({ parcel, order })),
  );

  const customerName = (order: Order) =>
    state.customers.find(customer => customer.id === order.customerId)?.name ??
    'Depot, awaiting allocation';

  const choose = (value: string) => {
    setRequested(null);
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('consignment');
    else next.set('consignment', value);
    setParams(next, { replace: true });
  };

  const options = [
    { value: 'all', label: `Every consignment, ${parcelCount(orders)} labels` },
    ...orders.map(order => ({
      value: order.id,
      label: `${order.reference}, ${order.parcels.length === 1 ? '1 label' : `${order.parcels.length} labels`}`,
    })),
  ];

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <Heading level={1}>Labels</Heading>
        <Text as="p" tone="muted">
          {`One label for every parcel on ${supplier.name}'s consignments, each with its own reference. Labels are only ever produced for this account.`}
        </Text>
      </header>

      <Alert tone="info" title="Prototype control: downloading does nothing" headingLevel={2}>
        <Text as="p">
          The Download labels button on this screen is a mock-up. Nothing is generated and no
          file reaches your machine. The labels below are real: every reference is read from the
          same demonstration data the rest of the prototype uses.
        </Text>
      </Alert>

      <div className={styles.controls}>
        <Select
          id="labels-consignment"
          label="Consignment"
          hint="Choose one consignment, or print every label on the account."
          className={styles.picker}
          value={selectedId}
          options={options}
          onChange={event => choose(event.target.value)}
        />
        <Button
          variant="secondary"
          icon="download"
          className={styles.download}
          onClick={() => setRequested(labels.length)}
        >
          Download labels
          <VisuallyHidden>Prototype control, no file is produced.</VisuallyHidden>
        </Button>
      </div>

      {requested === null ? null : (
        <Alert
          tone="info"
          title="No file was produced"
          headingLevel={2}
          onDismiss={() => setRequested(null)}
        >
          <Text as="p">
            {`In the finished system this would produce ${requested === 1 ? '1 label' : `${requested} labels`} as a PDF ready for the printer. In the prototype the button is here to show where the control sits, and nothing more.`}
          </Text>
        </Alert>
      )}

      <section className={styles.sheet} aria-labelledby="labels-sheet">
        <Heading level={2} size="xl" id="labels-sheet">
          {selectedId === 'all'
            ? 'Labels for every consignment on this account'
            : `Labels for ${selected[0]?.reference ?? 'this consignment'}`}
        </Heading>
        <Text as="p" size="sm" tone="muted">
          {`${labels.length === 1 ? '1 label' : `${labels.length} labels`}, one per parcel. Each reference is unique to the parcel it goes on.`}
        </Text>

        {labels.length === 0 ? (
          <EmptyState
            icon="parcel"
            headingLevel={3}
            title="No labels to print yet"
            description="Labels appear once this account has consignments on the board. Arrange a collection and they will be ready straight away."
          />
        ) : null}

        <ul className={styles.grid}>
          {labels.map(({ parcel, order }) => (
            <li key={parcel.id}>
              <article className={styles.label}>
                <div className={styles.labelTop}>
                  <Text as="span" size="sm" weight="bold">
                    Fast Delivery and Logistics
                  </Text>
                  <StatusPill status={order.status} />
                </div>

                <Heading level={3} size="lg" className={styles.parcelReference}>
                  {parcel.reference}
                </Heading>

                <PlaceholderBox
                  size="sm"
                  label={`Barcode for ${parcel.reference}`}
                  className={styles.barcode}
                />

                <dl className={styles.details}>
                  <DataPair term="From">
                    {`${supplier.name}, ${supplier.address.line1}, ${supplier.address.town} ${supplier.address.postcode}`}
                  </DataPair>
                  <DataPair term="To">
                    {`${customerName(order)}, ${order.delivery.line1}, ${order.delivery.town} ${order.delivery.postcode}`}
                  </DataPair>
                  <DataPair term="Consignment" mono>
                    {order.reference}
                  </DataPair>
                  <DataPair term="Contents">{parcel.description}</DataPair>
                  <DataPair term="Weight">{`${parcel.weightKg.toFixed(1)} kg`}</DataPair>
                  <DataPair term="Due">{formatDue(order.dueAt)}</DataPair>
                </dl>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
