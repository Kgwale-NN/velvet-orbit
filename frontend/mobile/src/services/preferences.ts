import { File, Paths } from 'expo-file-system';
import type { Theme } from '../theme/Theme';

export type Preferences = { theme: Theme; notifications: boolean };

function settingsFile(uid: string) {
  return new File(Paths.document, 'settings-' + encodeURIComponent(uid) + '.json');
}

export function readPreferences(uid: string): Preferences {
  try {
    const file = settingsFile(uid);
    const saved = file.exists ? JSON.parse(file.textSync()) : {};
    return {
      theme: saved.theme === 'Pearl' ? 'Pearl' : 'Blush',
      notifications: saved.notifications === true,
    };
  } catch {
    return { theme: 'Blush', notifications: false };
  }
}

export function savePreferences(uid: string, preferences: Preferences) {
  settingsFile(uid).write(JSON.stringify(preferences));
}
