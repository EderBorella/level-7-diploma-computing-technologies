export type Role = 'admin' | 'management' | 'supplier' | 'customer' | 'driver';

export type OrderStatus =
  | 'booked' | 'collected' | 'in-transit' | 'delivered' | 'failed';

export type ExceptionReason =
  | 'access-blocked' | 'recipient-absent' | 'parcel-damaged'
  | 'address-wrong' | 'refused' | 'vehicle-issue';

export type RecipientKind = 'resident' | 'neighbour' | 'reception' | 'safe-place';

export type Address = {
  line1: string;
  line2?: string;
  town: string;
  postcode: string;
};

export type User = {
  id: string;
  name: string;
  role: Role;
  email: string;
  active: boolean;
  /** Set for supplier, customer and driver users; scopes what they can see. */
  linkedId?: string;
  /** Exactly one user per role carries this; the login screen offers those five. */
  isDemoLogin: boolean;
};

export type Customer = { id: string; name: string; address: Address; phone: string };
export type Supplier = { id: string; name: string; address: Address; account: string };

export type Vehicle = { id: string; registration: string; type: 'van' | 'lorry'; capacity: number };

export type Driver = {
  id: string;
  name: string;
  vehicleId: string;
  phone: string;
  /** Hours already worked today, against a 9 hour daily driving limit. */
  hoursToday: number;
};

export type Parcel = {
  id: string;
  /** Human-readable label reference, e.g. FDL-2026-004821. */
  reference: string;
  weightKg: number;
  description: string;
};

export type Order = {
  id: string;
  reference: string;
  customerId: string;
  supplierId?: string;
  collection: Address;
  delivery: Address;
  parcels: Parcel[];
  status: OrderStatus;
  /** ISO date. Rendered as DD/MM/YYYY. */
  bookedAt: string;
  dueAt: string;
  deliveredAt?: string;
  driverId?: string;
  routeId?: string;
  pod?: ProofOfDelivery;
};

export type ProofOfDelivery = {
  recipientKind: RecipientKind;
  recipientNote?: string;
  signatureDataUrl?: string;
  photoPlaceholder: boolean;
  capturedAt: string;
};

export type RouteStop = {
  orderId: string;
  sequence: number;
  /** 24-hour clock, e.g. "14:20". */
  eta: string;
  completed: boolean;
};

export type DeliveryRoute = {
  id: string;
  reference: string;
  driverId: string;
  date: string;
  stops: RouteStop[];
  startedAt?: string;
};

export type DeliveryException = {
  id: string;
  orderId: string;
  reason: ExceptionReason;
  raisedBy: Role;
  raisedAt: string;
  note?: string;
  resolved: boolean;
};

export type Session = { userId: string } | null;

export type StoreState = {
  users: User[];
  customers: Customer[];
  suppliers: Supplier[];
  drivers: Driver[];
  vehicles: Vehicle[];
  orders: Order[];
  routes: DeliveryRoute[];
  exceptions: DeliveryException[];
  session: Session;
  /** Flipped by the driver header toggle and by starting a leg. */
  motion: 'stationary' | 'in-motion';
};
