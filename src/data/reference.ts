export const TOWNS: { town: string; postcodeArea: string }[] = [
  { town: 'Reading', postcodeArea: 'RG1' },
  { town: 'Slough', postcodeArea: 'SL1' },
  { town: 'Bracknell', postcodeArea: 'RG12' },
  { town: 'Maidenhead', postcodeArea: 'SL6' },
  { town: 'Wokingham', postcodeArea: 'RG40' },
  { town: 'Basingstoke', postcodeArea: 'RG21' },
  { town: 'High Wycombe', postcodeArea: 'HP11' },
  { town: 'Newbury', postcodeArea: 'RG14' },
  { town: 'Windsor', postcodeArea: 'SL4' },
  { town: 'Camberley', postcodeArea: 'GU15' },
];

export const STREETS = [
  'Kings Road', 'Oxford Road', 'Basingstoke Road', 'London Street',
  'Church Lane', 'Station Approach', 'Mill Lane', 'Queens Walk',
  'Bridge Street', 'Wellington Avenue', 'Cavendish Gardens', 'Elm Close',
];

/** Driver exception presets. Tap targets, never typing. */
export const EXCEPTION_PRESETS: { reason: string; label: string; hint: string }[] = [
  { reason: 'recipient-absent', label: 'Nobody in',        hint: 'No answer at the address' },
  { reason: 'access-blocked',   label: 'Cannot access',    hint: 'Gate, barrier or no parking' },
  { reason: 'parcel-damaged',   label: 'Parcel damaged',   hint: 'Damage found before handover' },
  { reason: 'address-wrong',    label: 'Address wrong',    hint: 'Address does not exist' },
  { reason: 'refused',          label: 'Refused',          hint: 'Recipient declined the parcel' },
  { reason: 'vehicle-issue',    label: 'Vehicle problem',  hint: 'Breakdown or road closure' },
];

/** The roles that can raise an exception from a screen of their own. */
export type ReportingRole = 'driver' | 'customer';

/**
 * Which reasons each role is actually in a position to report.
 *
 * The list is deliberately shared, so a problem reported at the door and one
 * reported by the customer arrive at the depot in the same shape and can be
 * counted together. That still holds: this filters what each role is
 * *offered*, and changes nothing about what is stored.
 *
 * What does not hold is offering every reason to everybody. A customer cannot
 * know that a van broke down, that a gate was locked, or that nobody answered
 * their own door: those are the driver's observations from the kerbside.
 * Offering them invites a report the office cannot act on and quietly
 * corrupts the exception figures management reads.
 *
 * A customer is left with what happened to their own parcel.
 */
export const REPORTABLE_REASONS: Record<ReportingRole, string[]> = {
  // At the door, and able to see every one of them.
  driver: EXCEPTION_PRESETS.map(preset => preset.reason),
  // Only what the customer can speak to first hand.
  customer: ['parcel-damaged', 'address-wrong', 'refused'],
};

/** The presets one role may choose from, in the shared order. */
export function exceptionPresetsFor(role: ReportingRole) {
  const allowed = new Set(REPORTABLE_REASONS[role]);
  return EXCEPTION_PRESETS.filter(preset => allowed.has(preset.reason));
}

/** Who took the parcel, as a tap rather than a keyboard. Satisfies UR-16. */
export const RECIPIENT_PRESETS: { kind: string; label: string }[] = [
  { kind: 'resident',   label: 'Resident' },
  { kind: 'neighbour',  label: 'Neighbour' },
  { kind: 'reception',  label: 'Reception' },
  { kind: 'safe-place', label: 'Left in safe place' },
];
