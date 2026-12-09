# Flight Track Map — backend

A standalone Node app that simulates flight tracks around `40.347600, -111.758776` and streams them over a WebSocket. It is the contract the frontend builds against. Don't modify it.

## Prerequisites

- Node 26.13.1 (`nvm use` reads `.nvmrc`)
- pnpm (npm or yarn work too; delete `pnpm-lock.yaml` first if you switch)

## Install and run

```sh
pnpm install
pnpm start
```

It listens on port 3000 and logs both URLs on start:

```
REST      http://localhost:3000/api
WebSocket ws://localhost:3000/ws
```

Override the port with `PORT=3001 pnpm start`. The frontend starter's dev proxy expects 3000, so change its `vite.config.ts` too if you do.

Watch the stream:

```sh
npx wscat -c ws://localhost:3000/ws
```

Other scripts: `pnpm check` (type-check), `pnpm lint`, `pnpm format`.

## Simulation rules

- The server owns the clock. Clients render what it sends and change it only through the REST API.
- Three states: `playing`, `paused`, `stopped`. The server starts `playing` at `simTime` 0.
- `simTime` runs from 0 to 120 seconds and wraps back to 0. It advances by real elapsed time × `speed`, so tick rate never changes how fast the sim runs.
- **Play** resumes from either `paused` or `stopped`. **Pause** freezes `simTime`. **Stop** freezes it and resets it to 0, which puts every track back at its start.
- Ticks are sent in every state, including `paused` and `stopped`, so every client sees state changes and scrubs at the next tick.
- `time` can be set in any state.
- `tickRate` and `speed` can be changed at any time.
- `trackCount` can be changed only while `stopped`. Changing it regenerates the tracks and broadcasts a new `snapshot` to every client.
- Tracks are deterministic: a given track count always produces the same tracks. Track `i` is the same in every set that contains it.
- Each track loops its closed waypoint path (the last waypoint connects back to the first) at a constant `baseSpeed`. `lapDuration` is the time one lap takes; `progress` is how far through the current lap the track is. Laps are independent of the 120 s wrap.
- `speed`, `tickRate`, `trackCount` and `filters` are saved to `data/settings.json` and restored on restart. `status`, `simTime` and the tracks are not. Delete `data/settings.json` and restart to go back to the defaults.

### Values

| Field                        | Values                                                                  |
| ---------------------------- | ----------------------------------------------------------------------- |
| `status`                     | `"playing"` · `"paused"` · `"stopped"`                                  |
| `simTime`                    | seconds, 0 ≤ t < 120                                                    |
| `speed`                      | `0.5` · `1` · `2` · `4` (default `1`)                                   |
| `tickRate`                   | ticks per second: `1` · `4` · `10` · `16` (default `4`)                 |
| `trackCount`                 | integer 1–50 (default `24`)                                             |
| `filters`                    | any JSON object (default `{}`); the server stores it and never reads it |
| `id`                         | `"TRK-01"` … `"TRK-50"`, stable for a given track number                |
| `classification`             | `"drone"` · `"plane"` · `"bird"` · `"unknown"`                          |
| `threat`                     | `"threat"` · `"unknown"` · `"friendly"`                                 |
| `altitude`                   | meters above ground; one value per track                                |
| `baseSpeed`, `speed` (track) | meters per second                                                       |
| `heading`                    | degrees, 0 = north, clockwise, 0 ≤ h < 360                              |
| `progress`                   | fraction of the current lap, 0 ≤ p < 1                                  |
| `lapDuration`                | seconds per lap                                                         |

## REST

JSON in and out, under `/api`. CORS allows every origin. Every error response is `{ "error": "<message>" }`.

| Method and path                 | Body                                         | Success                                 | Errors                    |
| ------------------------------- | -------------------------------------------- | --------------------------------------- | ------------------------- |
| `POST /api/simulation/play`     | none                                         | 200 `{ "status": "playing" }`           |                           |
| `POST /api/simulation/pause`    | none                                         | 200 `{ "status": "paused" }`            |                           |
| `POST /api/simulation/stop`     | none                                         | 200 `{ "status": "stopped" }`           |                           |
| `PUT /api/simulation/time`      | `{ "time": 42.5 }`, number 0–120             | 200 `{ "time": 42.5 }` (120 wraps to 0) | 400                       |
| `PUT /api/simulation/speed`     | `{ "speed": 2 }`, one of 0.5 / 1 / 2 / 4     | 200 `{ "speed": 2 }`                    | 400                       |
| `PUT /api/simulation/tick-rate` | `{ "tickRate": 16 }`, one of 1 / 4 / 10 / 16 | 200 `{ "tickRate": 16 }`                | 400                       |
| `PUT /api/settings/track-count` | `{ "trackCount": 36 }`, integer 1–50         | 200 `{ "trackCount": 36 }`              | 400; 409 unless `stopped` |
| `PUT /api/settings/filters`     | any JSON object                              | 200, echoes the object                  | 400                       |
| `GET /api/state`                | —                                            | 200, the current `snapshot` message     |                           |

- 400: the body isn't valid JSON, isn't a JSON object, or a value is missing, the wrong type or out of range. Numbers must be JSON numbers, not strings.
- 404 `{ "error": "Not found" }`: any other method or path.
- Changes take effect at once and show up in the next `tick`; the REST response doesn't wait for it.

## WebSocket

Connect to `ws://<host>/ws`. Every message is JSON with a `type` of `snapshot` or `tick`. The server never reads messages from clients.

### `snapshot`

Sent to a client when it connects, and to every client after the track count changes. It carries the full state and every track's definition. Build your client state from it; it replaces whatever you had.

```ts
{
	type: 'snapshot';
	status: 'playing' | 'paused' | 'stopped';
	simTime: number;
	speed: 0.5 | 1 | 2 | 4;
	tickRate: 1 | 4 | 10 | 16;
	trackCount: number;
	filters: Record<string, unknown>;
	tracks: {
		id: string;
		classification: 'drone' | 'plane' | 'bird' | 'unknown';
		threat: 'threat' | 'unknown' | 'friendly';
		waypoints: {
			lat: number;
			lon: number;
		}
		[];
		altitude: number;
		baseSpeed: number;
		lapDuration: number;
	}
	[];
}
```

A real `snapshot`, after a client had saved some filters, with `tracks` cut to the first two of 50:

```json
{
	"type": "snapshot",
	"status": "playing",
	"simTime": 58.934,
	"speed": 2,
	"tickRate": 10,
	"trackCount": 50,
	"filters": { "classification": ["drone"] },
	"tracks": [
		{
			"id": "TRK-01",
			"classification": "drone",
			"threat": "threat",
			"waypoints": [
				{ "lat": 40.363395, "lon": -111.775227 },
				{ "lat": 40.36929, "lon": -111.770004 },
				{ "lat": 40.362324, "lon": -111.76812 },
				{ "lat": 40.368219, "lon": -111.762896 },
				{ "lat": 40.361252, "lon": -111.761013 },
				{ "lat": 40.367147, "lon": -111.755789 },
				{ "lat": 40.36018, "lon": -111.753907 },
				{ "lat": 40.366075, "lon": -111.748682 },
				{ "lat": 40.359108, "lon": -111.746801 },
				{ "lat": 40.365002, "lon": -111.741576 }
			],
			"altitude": 242,
			"baseSpeed": 31.6,
			"lapDuration": 315.662
		},
		{
			"id": "TRK-02",
			"classification": "plane",
			"threat": "unknown",
			"waypoints": [
				{ "lat": 40.332818, "lon": -111.753178 },
				{ "lat": 40.332955, "lon": -111.741545 },
				{ "lat": 40.333091, "lon": -111.729912 },
				{ "lat": 40.331312, "lon": -111.729877 },
				{ "lat": 40.331176, "lon": -111.741509 },
				{ "lat": 40.331039, "lon": -111.753142 }
			],
			"altitude": 1789,
			"baseSpeed": 66.1,
			"lapDuration": 65.663
		}
	]
}
```

### `tick`

Broadcast to every client `tickRate` times a second, in every state. It carries the clock and every track's live position, in the same order as the snapshot's `tracks`.

```ts
{
	type: 'tick';
	status: 'playing' | 'paused' | 'stopped';
	simTime: number;
	tracks: {
		id: string;
		lat: number;
		lon: number;
		altitude: number;
		speed: number;
		heading: number;
		progress: number;
	}
	[];
}
```

A real `tick`, the one that followed the snapshot above, with `tracks` cut to two:

```json
{
	"type": "tick",
	"status": "playing",
	"simTime": 59.135,
	"tracks": [
		{
			"id": "TRK-01",
			"lat": 40.364463,
			"lon": -111.766225,
			"altitude": 242,
			"speed": 31.6,
			"heading": 34,
			"progress": 0.1873
		},
		{
			"id": "TRK-02",
			"lat": 40.331071,
			"lon": -111.750385,
			"altitude": 1789,
			"speed": 66.1,
			"heading": 269.1,
			"progress": 0.9006
		}
	]
}
```

Coordinates are rounded to 6 decimal places, `heading` to 0.1°, `progress` to 4 places and `simTime` to milliseconds.
