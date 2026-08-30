import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heading, Link, Text } from '../../../atoms';
import { Alert, Breadcrumb } from '../../../molecules';
import { OrderForm } from '../../../organisms';
import type { OrderFormValues } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import { REFERENCE_DATE } from '../../../../data/seed';
import type { Order, Parcel } from '../../../../types/domain';
import styles from './NewBooking.module.css';

/** The depot address, used when the work is not collected from a supplier. */
const DEPOT_FALLBACK = { line1: 'Unit 12, Meridian Trading Estate', town: 'Reading', postcode: 'RG2 0TG' };

/** Next free reference in the FDL-2026-nnnnnn series, so nothing ever collides. */
function nextReference(existing: string[]): string {
  const highest = existing.reduce((top, reference) => {
    const digits = Number(reference.slice(-6));
    return Number.isNaN(digits) ? top : Math.max(top, digits);
  }, 4820);
  return `FDL-2026-${String(highest + 1).padStart(6, '0')}`;
}

/**
 * Taking a booking over the telephone (UR-07 / SR-07).
 *
 * Two clicks from the board: New booking in the navigation, then Create
 * booking once the details are down. The form is the same one the amend
 * screen uses, so a booking is read back in exactly the shape it was taken.
 */
export function NewBooking() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [created, setCreated] = useState<Order | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  /** Bumped after a save so the form comes back empty for the next call. */
  const [formKey, setFormKey] = useState(0);

  const create = (values: OrderFormValues) => {
    if (!values.customerId) {
      setCreated(null);
      setProblem('Choose the customer the delivery is for before creating the booking.');
      return;
    }

    const reference = nextReference(state.orders.map(order => order.reference));
    const id = `ord-new-${state.orders.length + 1}`;
    const count = Math.max(1, Math.min(20, Math.round(values.parcelCount) || 1));

    const parcels: Parcel[] = Array.from({ length: count }, (_, index) => ({
      id: `${id}-pcl-${index + 1}`,
      reference: `${reference}-${index + 1}`,
      weightKg: 5,
      description: values.description.trim() || 'General goods',
    }));

    const supplier = state.suppliers.find(candidate => candidate.id === values.supplierId);

    const order: Order = {
      id,
      reference,
      customerId: values.customerId,
      supplierId: values.supplierId || undefined,
      collection: values.collection.line1
        ? { ...values.collection }
        : { ...(supplier ? supplier.address : DEPOT_FALLBACK) },
      delivery: { ...values.delivery },
      parcels,
      status: 'booked',
      bookedAt: `${REFERENCE_DATE}T09:00:00.000Z`,
      dueAt: `${values.dueAt || REFERENCE_DATE}T16:00:00.000Z`,
    };

    dispatch({ type: 'create-order', order });
    setProblem(null);
    setCreated(order);
    setFormKey(key => key + 1);
  };

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[
          { label: 'Active deliveries', to: '/admin' },
          { label: 'New booking' },
        ]}
      />

      <div className={styles.heading}>
        <Heading level={1}>New booking</Heading>
        <Text as="p" tone="muted">
          The form a booking is taken on over the telephone. It goes onto the board as soon as it
          is created, waiting for a driver.
        </Text>
      </div>

      {problem ? <Alert tone="warning" title={problem} headingLevel={2} /> : null}

      {created ? (
        <Alert
          tone="success"
          title={`Booking created, ${created.reference}`}
          headingLevel={2}
          action={
            <Link to={`/admin/order/${created.id}`} icon="parcel" standalone>
              Open this booking
            </Link>
          }
        >
          <Text as="p" size="sm">
            The booking is on the board with the status Booked. Assign a driver to it when the
            round is planned.
          </Text>
        </Alert>
      ) : null}

      <div className={styles.panel}>
        <OrderForm
          key={formKey}
          mode="create"
          customers={state.customers}
          suppliers={state.suppliers}
          onSubmit={create}
          onCancel={() => navigate('/admin')}
        />
      </div>
    </div>
  );
}
