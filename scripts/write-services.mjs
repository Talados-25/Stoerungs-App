// Wird vom Workflow „Dienstliste aktualisieren“ aufgerufen (ausgelöst von der App).
// Prüft die übergebene Dienstliste und schreibt sie nach worker/services.json.
// Eingabe: Umgebungsvariable SERVICES_JSON (JSON-Array wie aus „Cloud-Konfig teilen“).
import { writeFileSync } from 'node:fs';
import { ALARMS, CATALOG, resolveServices } from '../shared/checks.js';

const fail = (msg) => { console.error(`Abgelehnt: ${msg}`); process.exit(1); };

let list;
try {
  list = JSON.parse(process.env.SERVICES_JSON ?? '');
} catch {
  fail('kein gültiges JSON');
}
if (!Array.isArray(list) || list.length === 0) fail('erwartet wird eine nicht-leere Liste');
if (list.length > 100) fail('zu viele Einträge (max. 100)');

const clean = list.map((e, i) => {
  if (typeof e === 'string') {
    if (!CATALOG.some((c) => c.id === e)) fail(`Eintrag ${i + 1}: unbekannter Dienst „${e}“`);
    return e;
  }
  if (!e || typeof e !== 'object') fail(`Eintrag ${i + 1}: ungültig`);
  if (e.alarm !== undefined && !ALARMS.includes(e.alarm)) fail(`Eintrag ${i + 1}: unbekannte Alarmstufe „${e.alarm}“`);
  if (e.kind) {
    // Eigener Dienst: nur bekannte, harmlose Felder übernehmen
    if (!['http', 'statuspage'].includes(e.kind)) fail(`Eintrag ${i + 1}: Typ „${e.kind}“ nicht erlaubt`);
    if (typeof e.url !== 'string' || !/^https?:\/\//.test(e.url)) fail(`Eintrag ${i + 1}: URL fehlt oder ungültig`);
    if (typeof e.id !== 'string' || typeof e.name !== 'string') fail(`Eintrag ${i + 1}: id/name fehlen`);
    const out = { id: e.id.slice(0, 80), name: e.name.slice(0, 80), kind: e.kind, url: e.url.slice(0, 300), custom: true };
    return e.alarm && e.alarm !== 'normal' ? { ...out, alarm: e.alarm } : out;
  }
  if (!CATALOG.some((c) => c.id === e.id)) fail(`Eintrag ${i + 1}: unbekannter Dienst „${e.id}“`);
  return e.alarm && e.alarm !== 'normal' ? { id: e.id, alarm: e.alarm } : e.id;
});

const resolved = resolveServices(clean);
if (resolved.length !== clean.length) fail('nicht alle Einträge auflösbar');

writeFileSync(new URL('../worker/services.json', import.meta.url), JSON.stringify(clean, null, 2) + '\n');
console.log(`OK: ${clean.length} Dienste geschrieben`);
for (const s of resolved) console.log(`  ${s.alarm ?? 'normal'}\t${s.name}`);
