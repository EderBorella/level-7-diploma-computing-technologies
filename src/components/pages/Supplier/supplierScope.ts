import { useStore } from '../../../store/storeContext';
import type { Order, StoreState, Supplier, User } from '../../../types/domain';

export type SupplierScope = {
  state: StoreState;
  /** The signed-in supplier contact, when one is signed in. */
  user?: User;
  /** The supplier account that contact is linked to. Undefined means no access. */
  supplier?: Supplier;
  /** Only the consignments raised under `supplier`. Empty when there is no link. */
  orders: Order[];
};

/**
 * Everything a supplier screen is allowed to see, and nothing else (SR-18).
 *
 * The signed-in user carries a `linkedId`; that single id is what every list
 * on these three screens is filtered by. A user without one, an
 * administrator who typed `/supplier` into the address bar, or a contact whose
 * account has been unlinked, resolves to no supplier and therefore to no
 * consignments at all, rather than to everybody's.
 *
 * With no session at all the demo supplier contact stands in, so the screens
 * can be rendered on their own in Storybook. The route itself is behind
 * `RequireSession`, so that branch is never reached in the running prototype,
 * and it is still one supplier's data rather than a mixture.
 */
export function useSupplierScope(): SupplierScope {
  const { state } = useStore();

  const user =
    state.users.find(candidate => candidate.id === state.session?.userId) ??
    (state.session
      ? undefined
      : state.users.find(candidate => candidate.role === 'supplier' && candidate.isDemoLogin));

  const supplier =
    user?.role === 'supplier'
      ? state.suppliers.find(candidate => candidate.id === user.linkedId)
      : undefined;

  const orders = supplier
    ? state.orders.filter(order => order.supplierId === supplier.id)
    : [];

  return { state, user, supplier, orders };
}

/** How many parcels a set of consignments carries between them. */
export function parcelCount(orders: Order[]): number {
  return orders.reduce((total, order) => total + order.parcels.length, 0);
}
