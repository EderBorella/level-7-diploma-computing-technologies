import type { IconName } from '../components/atoms';
import type { Role } from '../types/domain';

/**
 * One entry in a role's navigation.
 *
 * `path` is the route exactly as `router.tsx` declares it, parameters and
 * all. `clickPath` is where the entry actually goes, the same string for a
 * static route, and a resolved URL for a parameterised one. Compare against
 * `path` when you want to know which route is open; hand `clickPath` to a
 * link.
 */
export type RoleRouteEntry = {
  path: string;
  /** The visible wording. Never replaced by the icon alone. */
  label: string;
  icon: IconName;
  clickPath: string;
};

const entry = (path: string, label: string, icon: IconName, clickPath = path): RoleRouteEntry => ({
  path,
  label,
  icon,
  clickPath,
});

/**
 * The navigation each role is offered. Detail screens reached from a row or a
 * card (a booking, an assignment, a stop) are deliberately absent: they are
 * routes, but they are not destinations anyone navigates to cold.
 */
export const roleRoutes: Record<Role, RoleRouteEntry[]> = {
  admin: [
    entry('/admin', 'Active deliveries', 'parcel'),
    entry('/admin/new', 'New booking', 'plus'),
    entry('/admin/routes', 'Routes', 'route'),
    entry('/admin/problems', 'Problems', 'warning'),
    entry('/admin/users', 'Users', 'users'),
  ],
  management: [
    entry('/management', 'Performance', 'chart'),
    entry('/management/service', 'Customer service', 'phone'),
    entry('/management/reports', 'Reports', 'download'),
    entry('/management/exceptions', 'Exceptions', 'warning'),
  ],
  supplier: [
    entry('/supplier', 'Consignments', 'parcel'),
    entry('/supplier/pickup', 'Arrange a collection', 'clock'),
    entry('/supplier/labels', 'Labels', 'download'),
  ],
  customer: [
    entry('/customer', 'Track a delivery', 'pin'),
    entry('/customer/book', 'Book a delivery', 'plus'),
    entry('/customer/history', 'Previous deliveries', 'clock'),
  ],
  driver: [entry('/driver', "Today's run", 'route')],
};

/** Where signing in as each role puts you. */
export const roleLandingPath: Record<Role, string> = {
  admin: '/admin',
  management: '/management',
  supplier: '/supplier',
  customer: '/customer',
  driver: '/driver',
};

/** The role a path belongs to, so a deep link can be guarded and labelled. */
export function roleForPath(pathname: string): Role | undefined {
  const segment = `/${pathname.split('/').filter(Boolean)[0] ?? ''}`;
  return (Object.keys(roleLandingPath) as Role[]).find(
    role => roleLandingPath[role] === segment,
  );
}

/**
 * Which navigation entry counts as the current page. The longest entry the
 * path starts with wins, so `/admin/routes` marks Routes rather than the
 * landing screen, and a detail route keeps its parent section marked.
 */
export function activeNavPath(entries: RoleRouteEntry[], pathname: string): string | undefined {
  const matches = entries
    .filter(item => pathname === item.clickPath || pathname.startsWith(`${item.clickPath}/`))
    .sort((a, b) => b.clickPath.length - a.clickPath.length);
  return matches[0]?.clickPath;
}
