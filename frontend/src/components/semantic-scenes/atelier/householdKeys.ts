// Share the exact lesson order without loading any of its vector artwork.
export const HOUSEHOLD_KEYS = [
  'actions.listen',
  'home.window',
  'food.food',
  'work.office',
  'home.chair',
  'home.refrigerator',
  'home.bed',
  'work.email',
  'home.shower',
  'home.table',
  'work.message',
  'home.door',
] as const;
export type HouseholdKey = (typeof HOUSEHOLD_KEYS)[number];

export function isHouseholdKey(key: string): key is HouseholdKey {
  return (HOUSEHOLD_KEYS as readonly string[]).includes(key);
}
