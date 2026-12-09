export type Classification = 'drone' | 'plane' | 'bird' | 'unknown';
export type Threat = 'threat' | 'unknown' | 'friendly';
export type Status = 'stopped' | 'playing' | 'paused';
export type Speed = 0.5 | 1 | 2 | 4;
export type TickRate = 1 | 4 | 10 | 16;
export type Filters = Record<string, unknown>;

export interface Waypoint {
	lat: number;
	lon: number;
}

export interface TrackDefinition {
	id: string;
	classification: Classification;
	threat: Threat;
	waypoints: Waypoint[];
	altitude: number;
	baseSpeed: number;
	lapDuration: number;
}

export interface Track extends TrackDefinition {
	segmentLengths: number[];
	lapLength: number;
}

export interface TrackState {
	id: string;
	lat: number;
	lon: number;
	altitude: number;
	speed: number;
	heading: number;
	progress: number;
}

export interface Settings {
	speed: Speed;
	tickRate: TickRate;
	trackCount: number;
	filters: Filters;
}

export interface SnapshotMessage extends Settings {
	type: 'snapshot';
	status: Status;
	simTime: number;
	tracks: TrackDefinition[];
}

export interface TickMessage {
	type: 'tick';
	status: Status;
	simTime: number;
	tracks: TrackState[];
}

export type ServerMessage = SnapshotMessage | TickMessage;
