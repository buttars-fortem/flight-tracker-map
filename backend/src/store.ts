import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { Settings } from './types.ts';

const DATA_DIR = new URL('../data/', import.meta.url);
const SETTINGS_FILE = new URL('settings.json', DATA_DIR);
const DEBOUNCE_MS = 250;

let pending: Settings | undefined;
let timer: NodeJS.Timeout | undefined;

export function loadSettings(): Record<string, unknown> {
	try {
		const parsed: unknown = JSON.parse(readFileSync(SETTINGS_FILE, 'utf8'));
		return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
	} catch {
		return {};
	}
}

export function saveSettings(settings: Settings): void {
	pending = settings;
	clearTimeout(timer);
	timer = setTimeout(flushSettings, DEBOUNCE_MS);
}

export function flushSettings(): void {
	clearTimeout(timer);
	if (!pending) return;
	mkdirSync(DATA_DIR, { recursive: true });
	writeFileSync(SETTINGS_FILE, `${JSON.stringify(pending, null, '\t')}\n`);
	pending = undefined;
}
