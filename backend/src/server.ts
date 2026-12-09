import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import * as simulation from './simulation.ts';
import { flushSettings } from './store.ts';
import type { ServerMessage } from './types.ts';

const PORT = Number(process.env.PORT ?? 3000);
const MAX_BODY_BYTES = 64 * 1024;

type Reply = [status: number, body: unknown];
type Handler = (body: Record<string, unknown>) => Reply;

class BadRequest extends Error {}

const invalid = (message: string): Reply => [400, { error: message }];

const routes: Record<string, Handler> = {
	'POST /api/simulation/play': () => [200, { status: simulation.play() }],
	'POST /api/simulation/pause': () => [200, { status: simulation.pause() }],
	'POST /api/simulation/stop': () => [200, { status: simulation.stop() }],
	'PUT /api/simulation/time': ({ time }) =>
		simulation.isTime(time)
			? [200, { time: simulation.setTime(time) }]
			: invalid(`time must be a number from 0 to ${simulation.DURATION}`),
	'PUT /api/simulation/speed': ({ speed }) =>
		simulation.isSpeed(speed)
			? [200, { speed: simulation.setSpeed(speed) }]
			: invalid(`speed must be one of ${simulation.SPEEDS.join(', ')}`),
	'PUT /api/simulation/tick-rate': ({ tickRate }) =>
		simulation.isTickRate(tickRate)
			? [200, { tickRate: simulation.setTickRate(tickRate) }]
			: invalid(`tickRate must be one of ${simulation.TICK_RATES.join(', ')}`),
	'PUT /api/settings/track-count': ({ trackCount }) => {
		if (!simulation.isTrackCount(trackCount)) {
			return invalid(
				`trackCount must be an integer from ${simulation.MIN_TRACKS} to ${simulation.MAX_TRACKS}`
			);
		}
		return simulation.setTrackCount(trackCount)
			? [200, { trackCount }]
			: [409, { error: 'trackCount can only change while the simulation is stopped' }];
	},
	'PUT /api/settings/filters': (filters) => [200, simulation.setFilters(filters)],
	'GET /api/state': () => [200, simulation.snapshot()]
};

async function readBody(request: IncomingMessage): Promise<Record<string, unknown>> {
	let raw = '';
	for await (const chunk of request) {
		raw += chunk;
		if (raw.length > MAX_BODY_BYTES) throw new BadRequest('Request body is too large');
	}
	if (!raw.trim()) return {};
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		throw new BadRequest('Request body must be valid JSON');
	}
	if (!simulation.isFilters(parsed)) throw new BadRequest('Request body must be a JSON object');
	return parsed;
}

function send(response: ServerResponse, status: number, body?: unknown): void {
	response.writeHead(status, {
		'Access-Control-Allow-Origin': '*',
		'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type',
		...(body === undefined ? {} : { 'Content-Type': 'application/json' })
	});
	response.end(body === undefined ? undefined : JSON.stringify(body));
}

async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
	const { pathname } = new URL(request.url ?? '/', 'http://localhost');
	if (request.method === 'OPTIONS' && pathname.startsWith('/api/')) return send(response, 204);

	const handler = routes[`${request.method} ${pathname}`];
	if (!handler) return send(response, 404, { error: 'Not found' });

	try {
		send(response, ...handler(await readBody(request)));
	} catch (error) {
		if (error instanceof BadRequest) return send(response, 400, { error: error.message });
		console.error(error);
		send(response, 500, { error: 'Internal server error' });
	}
}

const server = createServer((request, response) => void handle(request, response));
const sockets = new WebSocketServer({ server, path: '/ws' });
const clients = new Set<WebSocket>();

sockets.on('connection', (socket) => {
	clients.add(socket);
	socket.on('close', () => clients.delete(socket));
	socket.on('error', () => clients.delete(socket));
	socket.send(JSON.stringify(simulation.snapshot()));
});

function broadcast(message: ServerMessage): void {
	const data = JSON.stringify(message);
	for (const client of clients) {
		if (client.readyState === WebSocket.OPEN) client.send(data);
	}
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
	process.on(signal, () => {
		flushSettings();
		process.exit(0);
	});
}

server.listen(PORT, () => {
	simulation.start(broadcast);
	console.log(`REST      http://localhost:${PORT}/api`);
	console.log(`WebSocket ws://localhost:${PORT}/ws`);
});
