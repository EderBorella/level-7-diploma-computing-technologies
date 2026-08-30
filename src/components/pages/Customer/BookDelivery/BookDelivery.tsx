import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Annotation, Heading, Link, Text } from '../../../atoms';
import { Alert, Breadcrumb } from '../../../molecules';
import { OrderForm } from '../../../organisms';
import type { OrderFormValues } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import { REFERENCE_DATE } from '../../../../data/seed';
import type { Address, Order, Parcel } from '../../../../types/domain';
import { formatUkDate, nextReference, useCustomerScope } from '../customerData';
import styles from './BookDelivery.module.css';

/** Where work is collected from when it is not coming from a supplier. */
const DEPOT: Address = {
  line1: 'Unit 12, Meridian Trading Estate',
  town: 'Reading',
  postcode: 'RG2 0TG',
};

/** The first working day a customer booking can realistically be promised. */
const DEFAULT_DUE = '2026-08-31';

/**
 * A customer booking their own delivery (UR-11 / SR-11).
 *
 * The same `OrderForm` the depot takes a telephone booking on, so a booking
 * made by a customer and one taken by an administrator hold exactly the same
 * facts. Two differences, both about scope: the customer list holds only this
 * account, and the delivery address arrives already filled in from the account
 * record. The order is stamped with the signed-in account's id whatever the
 * form says, so a booking cannot be attached to somebody else.
 */
export function BookDelivery() {
  const { state, dispatch } = useStore();
  const { customer, orders } = useCustomerScope();
  const navigate = useNavigate();
  const [created, setCreated] = useState<Order | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  /** Bumped after a save so the form comes back ready for the next booking. */
  const [formKey, setFormKey] = useState(0);

  /**
   * A blank booking, already carrying the two things the account knows: who is
   * booking, and where it is going. `OrderForm` seeds itself from this rather
   * than asking a customer to pick themselves out of a list of one.
   */
  const template: Order | undefined = customer
    ? {
        id: 'customer-booking-template',
        reference: '',
        customerId: customer.id,
        collection: { line1: '', town: '', postcode: '' },
        delivery: { ...customer.address },
        parcels: [
          { id: 'customer-booking-template-1', reference: '', weightKg: 5, description: '' },
        ],
        status: 'booked',
        bookedAt: `${REFERENCE_DATE}T09:00:00.000Z`,
        dueAt: DEFAULT_DUE,
      }
    : undefined;

  const book = (values: OrderFormValues) => {
    if (!customer) {
      setCreated(null);
      setProblem('Your sign-in is not attached to a customer account, so a booking cannot be taken.');
      return;
    }

    if (!values.delivery.line1.trim() || !values.delivery.postcode.trim()) {
      setCreated(null);
      setProblem('Give the delivery street address and postcode before booking the delivery.');
      return;
    }

    const reference = nextReference(state.orders.map(order => order.reference));
    const id = `ord-cus-${state.orders.length + 1}`;
    const count = Math.max(1, Math.min(20, Math.round(values.parcelCount) || 1));
    const supplier = state.suppliers.find(candidate => candidate.id === values.supplierId);

    const parcels: Parcel[] = Array.from({ length: count }, (_, index) => ({
      id: `${id}-pcl-${index + 1}`,
      reference: `${reference}-${index + 1}`,
      weightKg: 5,
      description: values.description.trim() || 'General goods',
    }));

    const order: Order = {
      id,
      reference,
      // The account, not the form. A customer books for themselves and for
      // nobody else, whatever arrives in the submitted values.
      customerId: customer.id,
      supplierId: values.supplierId || undefined,
      collection: values.collection.line1.trim()
        ? { ...values.collection }
        : { ...(supplier ? supplier.address : DEPOT) },
      delivery: { ...values.delivery },
      parcels,
      status: 'booked',
      bookedAt: `${REFERENCE_DATE}T09:00:00.000Z`,
      dueAt: `${values.dueAt || DEFAULT_DUE}T16:00:00.000Z`,
    };

    dispatch({ type: 'create-order', order });
    setProblem(null);
    setCreated(order);
    setFormKey(key => key + 1);
  };

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[{ label: 'Track a delivery', to: '/customer' }, { label: 'Book a delivery' }]}
      />

      <div className={styles.heading}>
        <Heading level={1}>Book a delivery</Heading>
        <Text as="p" tone="muted">
          {customer
            ? `Booking on the ${customer.name} account. Where it is going is already filled in from your account. Change it if this one goes somewhere else.`
            : 'Tell us where the delivery is collected from and where it is going.'}
        </Text>
        <Text as="p" size="sm" tone="muted">
          {`You have ${orders.length === 1 ? '1 booking' : `${orders.length} bookings`} on your account so far.`}
        </Text>
      </div>

      {problem ? <Alert tone="warning" title={problem} headingLevel={2} /> : null}

      {created ? (
        <Alert
          tone="success"
          headingLevel={2}
          title={`Delivery booked, ${created.reference}`}
          action={
            <Link to={`/customer?order=${created.id}`} icon="pin" standalone>
              Track this delivery
            </Link>
          }
        >
          <Text as="p" size="sm">
            {`Booked to ${created.delivery.town} ${created.delivery.postcode}, due ${formatUkDate(created.dueAt)}. The depot will put a driver on it, and you can follow it from Track a delivery.`}
          </Text>
        </Alert>
      ) : null}

      <div className={styles.panel}>
        <OrderForm
          key={formKey}
          mode="create"
          customers={customer ? [customer] : []}
          suppliers={state.suppliers}
          order={template}
          submitLabel="Book this delivery"
          onSubmit={book}
          onCancel={() => navigate('/customer')}
        />
      </div>

      <Annotation block>
        The account is fixed to the signed-in customer and the delivery address is seeded from
        the account record, so a customer cannot book against somebody else&rsquo;s account even
        by editing the form.
      </Annotation>
    </div>
  );
}
