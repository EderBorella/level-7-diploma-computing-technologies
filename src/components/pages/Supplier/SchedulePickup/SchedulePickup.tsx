import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heading, Link, Text } from '../../../atoms';
import { Alert, Breadcrumb } from '../../../molecules';
import { ConsignmentForm } from '../../../organisms';
import type { ConsignmentFormValues } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import { REFERENCE_DATE } from '../../../../data/seed';
import type { Address, Order, Parcel } from '../../../../types/domain';
import { useSupplierScope } from '../supplierScope';
import styles from './SchedulePickup.module.css';

/**
 * Where a bulk collection is taken to. Goods come into the depot and are
 * allocated to a customer delivery there, which is why the request carries no
 * customer of its own.
 */
const DEPOT: Address = {
  line1: 'Unit 12, Brunel Trade Centre',
  line2: 'Fast Delivery and Logistics',
  town: 'Reading',
  postcode: 'RG2 0TG',
};

/** Next free reference in the FDL-2026-nnnnnn series, so nothing ever collides. */
function nextReference(existing: string[]): string {
  const highest = existing.reduce((top, reference) => {
    const digits = Number(reference.slice(-6));
    return Number.isNaN(digits) ? top : Math.max(top, digits);
  }, 4820);
  return `FDL-2026-${String(highest + 1).padStart(6, '0')}`;
}

/**
 * Arranging a bulk collection (UR-01 / SR-01).
 *
 * Two clicks from the landing screen: "Arrange a collection", fill the form,
 * "Submit pickup request". The collection address is the account's own and is
 * shown rather than asked for, so the wrong one cannot reach the run sheet.
 *
 * The request goes into the store as a consignment with the status Booked,
 * raised against this supplier and nobody else, so it appears on the supplier's
 * own list straight away and on the planner's board waiting for a driver.
 */
export function SchedulePickup() {
  const { supplier } = useSupplierScope();
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [created, setCreated] = useState<Order | null>(null);
  /** Bumped after a save so the form comes back empty for the next request. */
  const [formKey, setFormKey] = useState(0);

  if (!supplier) {
    return (
      <div className={styles.page}>
        <Heading level={1}>Arrange a collection</Heading>
        <Alert tone="warning" title="This account is not linked to a supplier" headingLevel={2}>
          <Text as="p">
            A collection is always booked against a supplier account, and the account you are
            signed in with is not linked to one. Sign in as a supplier contact, or ask an
            administrator to link the account.
          </Text>
        </Alert>
      </div>
    );
  }

  const create = (values: ConsignmentFormValues) => {
    const reference = nextReference(state.orders.map(order => order.reference));
    const id = `ord-pickup-${state.orders.length + 1}`;
    const count = Math.max(1, Math.min(200, Math.round(values.consignmentCount) || 1));
    const perParcel = Math.round((values.totalWeightKg / count) * 10) / 10;
    const description = values.goods.trim() || 'General goods, collected in bulk';

    const parcels: Parcel[] = Array.from({ length: count }, (_, index) => ({
      id: `${id}-pcl-${index + 1}`,
      reference: `${reference}-${index + 1}`,
      weightKg: perParcel,
      description,
    }));

    const order: Order = {
      id,
      reference,
      // A bulk collection has no customer until the depot allocates it, so the
      // field is left empty rather than filled with somebody who did not order it.
      customerId: '',
      supplierId: supplier.id,
      collection: { ...supplier.address },
      delivery: { ...DEPOT },
      parcels,
      status: 'booked',
      bookedAt: `${REFERENCE_DATE}T09:00:00.000Z`,
      dueAt: values.pickupDate || REFERENCE_DATE,
    };

    dispatch({ type: 'create-order', order });
    setCreated(order);
    setFormKey(key => key + 1);
  };

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[{ label: 'Consignments', to: '/supplier' }, { label: 'Arrange a collection' }]}
      />

      <div className={styles.heading}>
        <Heading level={1}>Arrange a collection</Heading>
        <Text as="p" tone="muted">
          {`Book a van to collect in bulk from ${supplier.name}. Tell us when the goods will be ready and roughly what is coming, and a vehicle is put against it.`}
        </Text>
      </div>

      {created ? (
        <Alert
          tone="success"
          title={`Collection requested, ${created.reference}`}
          headingLevel={2}
          onDismiss={() => setCreated(null)}
          action={
            <Link to="/supplier" icon="parcel" standalone>
              Back to your consignments
            </Link>
          }
        >
          <Text as="p">
            {`${created.parcels.length === 1 ? '1 consignment is' : `${created.parcels.length} consignments are`} on the board with the status Booked, waiting for a driver. Labels for them are ready to print.`}
          </Text>
          <Link to={`/supplier/labels?consignment=${created.id}`} icon="download" standalone>
            Print the labels for this collection
          </Link>
        </Alert>
      ) : null}

      <div className={styles.panel}>
        <ConsignmentForm
          key={formKey}
          supplier={supplier}
          onSubmit={create}
          onCancel={() => navigate('/supplier')}
        />
      </div>
    </div>
  );
}
