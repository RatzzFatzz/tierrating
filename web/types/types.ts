export type MediaState = "COMPLETED" | "IN_PROGRESS" | "PLANNING" | "DROPPED" | "PAUSED" | "OWNED";

export interface TierlistEntry {
	id: string;
	score: number;
	title: string;
	cover: string;
	tier?: Tier;
	state: MediaState | null;
	index: number;
}

export interface Tier {
	name: string;
	score: number;
	adjustedScore: number;
	color: string;
}

export type EditableTier = Tier & { id: string };
