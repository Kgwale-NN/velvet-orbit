const guestTabs = ['Menu', 'Cart', 'Settings'] as const;
const customerTabs = ['Menu', 'Cart', 'Orders', 'Settings'] as const;

export type MenuTab = typeof guestTabs[number] | typeof customerTabs[number];

export function getMenuTabs(signedIn: boolean): readonly MenuTab[] {
  return signedIn ? customerTabs : guestTabs;
}
