import { bearing, generate, round } from './generator.ts';
import { loadSettings, saveSettings } from './store.ts';
import type {
	Filters,
	ServerMessage,
	Settings,
	SnapshotMessage,
	Speed,
	Status,
	TickMessage,
	TickRate,
	Track,
	TrackState
} from './types.ts';

export const DURATION = 120;
export const SPEEDS: readonly Speed[] = [0.5, 1, 2, 4];
export const TICK_RATES: readonly TickRate[] = [1, 4, 10, 16];
export const MIN_TRACKS = 1;
export const MAX_TRACKS = 50;
const SEED = 1;

export const isSpeed = (value: unknown): value is Speed => SPEEDS.includes(value as Speed);
export const isTickRate = (value: unknown): value is TickRate =>
	TICK_RATES.includes(value as TickRate);
export const isTrackCount = (value: unknown): value is number =>
	Number.isInteger(value) && (value as number) >= MIN_TRACKS && (value as number) <= MAX_TRACKS;
export const isTime = (value: unknown): value is number =>
	typeof value === 'number' && value >= 0 && value <= DURATION;
export const isFilters = (value: unknown): value is Filters =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const saved = loadSettings();
const settings: Settings = {
	speed: isSpeed(saved.speed) ? saved.speed : 1,
	tickRate: isTickRate(saved.tickRate) ? saved.tickRate : 4,
	trackCount: isTrackCount(saved.trackCount) ? saved.trackCount : 24,
	filters: isFilters(saved.filters) ? saved.filters : {}
};

let status: Status = 'playing';
let simTime = 0;
let tracks: Track[] = generate(settings.trackCount, SEED);
let lastTickAt = performance.now();
let clock: NodeJS.Timeout | undefined;
let emit: (message: ServerMessage) => void = () => {};

export function start(onMessage: (message: ServerMessage) => void): void {
	emit = onMessage;
	startClock();
}

function startClock(): void {
	clearInterval(clock);
	lastTickAt = performance.now();
	clock = setInterval(tick, 1000 / settings.tickRate);
}

function tick(): void {
	const now = performance.now();
	const elapsed = (now - lastTickAt) / 1000;
	lastTickAt = now;
	if (status === 'playing') simTime = (simTime + elapsed * settings.speed) % DURATION;
	emit(tickMessage());
}

function trackState(track: Track): TrackState {
	const progress = (simTime % track.lapDuration) / track.lapDuration;
	const { waypoints, segmentLengths } = track;
	let remaining = progress * track.lapLength;
	let index = 0;
	while (index < segmentLengths.length - 1 && remaining > segmentLengths[index]) {
		remaining -= segmentLengths[index];
		index++;
	}
	const from = waypoints[index];
	const to = waypoints[(index + 1) % waypoints.length];
	const fraction = segmentLengths[index] > 0 ? Math.min(remaining / segmentLengths[index], 1) : 0;

	return {
		id: track.id,
		lat: round(from.lat + (to.lat - from.lat) * fraction, 6),
		lon: round(from.lon + (to.lon - from.lon) * fraction, 6),
		altitude: track.altitude,
		speed: track.baseSpeed,
		heading: round(bearing(from, to), 1) % 360,
		progress: round(progress, 4)
	};
}

function tickMessage(): TickMessage {
	return { type: 'tick', status, simTime: round(simTime, 3), tracks: tracks.map(trackState) };
}

export function snapshot(): SnapshotMessage {
	return {
		type: 'snapshot',
		status,
		simTime: round(simTime, 3),
		...settings,
		tracks: tracks.map(
			({ id, classification, threat, waypoints, altitude, baseSpeed, lapDuration }) => ({
				id,
				classification,
				threat,
				waypoints,
				altitude,
				baseSpeed,
				lapDuration
			})
		)
	};
}

export function play(): Status {
	return (status = 'playing');
}

export function pause(): Status {
	return (status = 'paused');
}

export function stop(): Status {
	simTime = 0;
	return (status = 'stopped');
}

export function setTime(time: number): number {
	return (simTime = time % DURATION);
}

export function setSpeed(speed: Speed): Speed {
	settings.speed = speed;
	saveSettings(settings);
	return speed;
}

export function setTickRate(tickRate: TickRate): TickRate {
	settings.tickRate = tickRate;
	saveSettings(settings);
	startClock();
	return tickRate;
}

export function setTrackCount(trackCount: number): boolean {
	if (status !== 'stopped') return false;
	settings.trackCount = trackCount;
	tracks = generate(trackCount, SEED);
	saveSettings(settings);
	emit(snapshot());
	return true;
}

export function setFilters(filters: Filters): Filters {
	settings.filters = filters;
	saveSettings(settings);
	return filters;
}
