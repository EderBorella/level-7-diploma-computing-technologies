import type { Role } from '../../types/domain';

/** The five roles, in the order the prototype presents them. */
export const ROLE_ORDER: Role[] = ['admin', 'management', 'supplier', 'customer', 'driver'];

/**
 * The wording used for a role wherever one is shown. "admin" is never put in
 * front of anyone, the screens say "Administrator".
 */
export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  management: 'Management',
  supplier: 'Supplier',
  customer: 'Customer',
  driver: 'Driver',
};
