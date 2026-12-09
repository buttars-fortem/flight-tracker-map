import type { Classification, Threat, Track, Waypoint } from './types.ts';

export const CENTER: Waypoint = { lat: 40.3476, lon: -111.758776 };

const EARTH_RADIUS = 6_371_000;
const MAX_RADIUS = 4_900;
const CLASSIFICATIONS: Classification[] = ['drone', 'plane', 'bird', 'unknown'];
const THREATS: Threat[] = ['threat', 'unknown', 'friendly'];

const RANGES: Record<Classification, { altitude: [number, number]; speed: [number, number] }> = {
	bird: { altitude: [30, 300], speed: [5, 20] },
	drone: { altitude: [50, 500], speed: [10, 40] },
	plane: { altitude: [1_000, 3_000], speed: [60, 150] },
	unknown: { altitude: [30, 3_000], speed: [5, 150] }
};

type Random = () => number;
type Point = { x: number; y: number };
type Shape = (random: Random, anchor: Point, size: number) => Point[];

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export function haversine(a: Waypoint, b: Waypoint): number {
	const dLat = toRadians(b.lat - a.lat);
	const dLon = toRadians(b.lon - a.lon);
	const h =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2;
	return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}

export function bearing(a: Waypoint, b: Waypoint): number {
	const lat1 = toRadians(a.lat);
	const lat2 = toRadians(b.lat);
	const dLon = toRadians(b.lon - a.lon);
	const y = Math.sin(dLon) * Math.cos(lat2);
	const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
	return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

function destination(origin: Waypoint, bearingDegrees: number, distance: number): Waypoint {
	const angular = distance / EARTH_RADIUS;
	const theta = toRadians(bearingDegrees);
	const lat1 = toRadians(origin.lat);
	const lon1 = toRadians(origin.lon);
	const lat2 = Math.asin(
		Math.sin(lat1) * Math.cos(angular) + Math.cos(lat1) * Math.sin(angular) * Math.cos(theta)
	);
	const lon2 =
		lon1 +
		Math.atan2(
			Math.sin(theta) * Math.sin(angular) * Math.cos(lat1),
			Math.cos(angular) - Math.sin(lat1) * Math.sin(lat2)
		);
	return { lat: round(toDegrees(lat2), 6), lon: round(toDegrees(lon2), 6) };
}

function toWaypoint({ x, y }: Point): Waypoint {
	const distance = Math.min(Math.hypot(x, y), MAX_RADIUS);
	return destination(CENTER, toDegrees(Math.atan2(x, y)), distance);
}

export const round = (value: number, digits: number) => {
	const factor = 10 ** digits;
	return Math.round(value * factor) / factor;
};

function mulberry32(seed: number): Random {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
	};
}

const between = (random: Random, min: number, max: number) => min + random() * (max - min);
const integerBetween = (random: Random, min: number, max: number) =>
	Math.floor(between(random, min, max + 1));

const along = (origin: Point, angle: number, distance: number): Point => ({
	x: origin.x + Math.sin(angle) * distance,
	y: origin.y + Math.cos(angle) * distance
});

const transit: Shape = (random, anchor, size) => {
	const count = integerBetween(random, 4, 6);
	const angle = random() * Math.PI * 2;
	const length = size * 2.5;
	const start = along(anchor, angle + Math.PI, length / 2);
	return Array.from({ length: count }, (_, i) =>
		along(
			along(start, angle, (length * i) / (count - 1)),
			angle + Math.PI / 2,
			between(random, -80, 80)
		)
	);
};

const orbit: Shape = (random, anchor, size) => {
	const count = integerBetween(random, 6, 10);
	const radius = size * between(random, 0.3, 0.6);
	const stretch = between(random, 0.6, 1);
	const rotation = random() * Math.PI * 2;
	const direction = random() < 0.5 ? 1 : -1;
	return Array.from({ length: count }, (_, i) => {
		const t = (direction * i * Math.PI * 2) / count;
		const x = Math.cos(t) * radius;
		const y = Math.sin(t) * radius * stretch;
		return {
			x: anchor.x + x * Math.cos(rotation) - y * Math.sin(rotation),
			y: anchor.y + x * Math.sin(rotation) + y * Math.cos(rotation)
		};
	});
};

const zigzag: Shape = (random, anchor, size) => {
	const count = integerBetween(random, 5, 10);
	const angle = random() * Math.PI * 2;
	const length = size * 2;
	const amplitude = between(random, 150, 500);
	const start = along(anchor, angle + Math.PI, length / 2);
	return Array.from({ length: count }, (_, i) =>
		along(
			along(start, angle, (length * i) / (count - 1)),
			angle + Math.PI / 2,
			i % 2 === 0 ? amplitude : -amplitude
		)
	);
};

const outAndBack: Shape = (random, anchor, size) => {
	const legs = integerBetween(random, 2, 5);
	const angle = random() * Math.PI * 2;
	const length = size * between(random, 1, 2);
	const offset = between(random, 100, 300);
	const out = Array.from({ length: legs }, (_, i) =>
		along(anchor, angle, (length * i) / (legs - 1))
	);
	const back = out.map((point) => along(point, angle + Math.PI / 2, offset)).reverse();
	return [...out, ...back];
};

const SHAPES: Shape[] = [transit, orbit, zigzag, outAndBack];

function createTrack(random: Random, index: number): Track {
	const classification = CLASSIFICATIONS[index % CLASSIFICATIONS.length];
	const threat = THREATS[index % THREATS.length];
	const { altitude, speed } = RANGES[classification];
	const shape = SHAPES[Math.floor(random() * SHAPES.length)];
	const anchor = along({ x: 0, y: 0 }, random() * Math.PI * 2, between(random, 0, 3_500));
	const size =
		classification === 'plane' ? between(random, 1_500, 3_000) : between(random, 400, 1_400);
	const waypoints = shape(random, anchor, size).map(toWaypoint);
	const segmentLengths = waypoints.map((point, i) =>
		haversine(point, waypoints[(i + 1) % waypoints.length])
	);
	const lapLength = segmentLengths.reduce((sum, length) => sum + length, 0);
	const baseSpeed = round(between(random, ...speed), 1);

	return {
		id: `TRK-${String(index + 1).padStart(2, '0')}`,
		classification,
		threat,
		waypoints,
		altitude: Math.round(between(random, ...altitude)),
		baseSpeed,
		lapDuration: round(lapLength / baseSpeed, 3),
		segmentLengths,
		lapLength
	};
}

export function generate(count: number, seed: number): Track[] {
	const random = mulberry32(seed);
	return Array.from({ length: count }, (_, i) => createTrack(random, i));
}
