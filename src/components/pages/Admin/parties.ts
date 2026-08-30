import type { Customer, Order, Supplier } from '../../../types/domain';

/**
 * Who a booking is for, as a planner would say it.
 *
 * Most orders name a customer. A bulk collection arranged by a supplier does
 * not: it is one van visiting one warehouse, so there is no single end
 * customer to name and `customerId` is deliberately empty. Falling back to
 * "Unknown customer" there reads as missing data on the board when the record
 * is in fact complete, so a collection is named by the supplier that booked it.
 *
 * "Unknown customer" is kept for the genuine case, an id that resolves to
 * nobody, where it is an honest description of a broken reference.
 */
export function counterpartyName(
  order: Pick<Order, 'customerId' | 'supplierId'>,
  customers: Customer[],
  suppliers: Supplier[],
): string {
  const customer = customers.find(candidate => candidate.id === order.customerId);
  if (customer) return customer.name;

  const supplier = order.supplierId
    ? suppliers.find(candidate => candidate.id === order.supplierId)
    : undefined;
  if (supplier) return `${supplier.name} (collection)`;

  return 'Unknown customer';
}
