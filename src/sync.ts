// Automatische Übertragung der Dienstliste (inkl. Alarmstufen) an den Cloud-Prüfer.
// Die App startet dafür den GitHub-Workflow „Dienstliste aktualisieren“ – das Token braucht nur
// „Actions: Read and write“ für dieses eine Repository und liegt im iPhone-Schlüsselbund.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { exportWorkerConfig } from './monitor';

const TOKEN_KEY = 'githubToken';
const K = { repo: 'syncRepo', last: 'syncLast', lastConfig: 'syncLastConfig' };
export const DEFAULT_REPO = 'Talados-25/Stoerungs-App';
const WORKFLOW = 'update-services.yml';

export interface SyncStatus { at: string; ok: boolean; message: string }

export async function loadRepo(): Promise<string> {
  return (await AsyncStorage.getItem(K.repo).catch(() => null)) || DEFAULT_REPO;
}
export const saveRepo = (repo: string) => AsyncStorage.setItem(K.repo, repo.trim());

export async function hasToken(): Promise<boolean> {
  return !!(await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null));
}
export async function saveToken(token: string): Promise<void> {
  const t = token.trim();
  if (t) await SecureStore.setItemAsync(TOKEN_KEY, t);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.removeItem(K.lastConfig); // nach neuem Token beim nächsten Mal sicher übertragen
}

export async function loadSyncStatus(): Promise<SyncStatus | null> {
  try {
    const v = await AsyncStorage.getItem(K.last);
    return v ? (JSON.parse(v) as SyncStatus) : null;
  } catch {
    return null;
  }
}

async function remember(status: SyncStatus) {
  await AsyncStorage.setItem(K.last, JSON.stringify(status)).catch(() => {});
  return status;
}

/**
 * Überträgt die aktuelle Dienstliste. Ohne Token passiert nichts (null).
 * Ohne `force` wird nur gesendet, wenn sich die Liste seit der letzten erfolgreichen Übertragung geändert hat.
 */
export async function syncServices(force = false): Promise<SyncStatus | null> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
  if (!token) return null;
  const config = await exportWorkerConfig();
  if (!force && config === (await AsyncStorage.getItem(K.lastConfig).catch(() => null))) return null;

  const repo = await loadRepo();
  const at = new Date().toISOString();
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${WORKFLOW}/dispatches`, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      // Kompakt senden – das Eingabefeld des Workflows ist begrenzt
      body: JSON.stringify({ ref: 'main', inputs: { services: JSON.stringify(JSON.parse(config)) } }),
    });
    if (res.status === 204) {
      await AsyncStorage.setItem(K.lastConfig, config).catch(() => {});
      return remember({ at, ok: true, message: 'Übertragen – gilt ab dem nächsten Prüflauf' });
    }
    const hint =
      res.status === 401 ? 'Token ungültig oder abgelaufen'
      : res.status === 403 ? 'Token hat keine Berechtigung (Actions: Read and write?)'
      : res.status === 404 ? 'Repository oder Workflow nicht gefunden (Token für dieses Repository?)'
      : res.status === 422 ? 'GitHub hat die Liste abgelehnt'
      : `GitHub antwortet mit HTTP ${res.status}`;
    return remember({ at, ok: false, message: hint });
  } catch (e) {
    return remember({ at, ok: false, message: `Keine Verbindung zu GitHub (${(e as Error).message})` });
  }
}
