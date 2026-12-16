const guestTabs = ['Menu', 'Cart', 'Sign in', 'Sign up'] as const;
const customerTabs = ['Menu', 'Cart', 'Orders', 'Profile'] as const;

export type MenuTab = typeof guestTabs[number] | typeof customerTabs[number];

export function getMenuTabs(signedIn: boolean): readonly MenuTab[] {
  return signedIn ? customerTabs : guestTabs;
}
