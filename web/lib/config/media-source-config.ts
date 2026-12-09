import { MediaState } from "@/types/types";

export interface MediaSourceConfig {
	id: string;
	name: string;
	types: MediaSourceTypeConfig[];
	statusBuckets: MediaState[];
}

export interface MediaSourceTypeConfig {
	id: string;
	name: string;
}

export type MediaSource = "ANILIST" | "TRAKT" | "STEAM";

export const MEDIA_SOURCE_CONFIG: Record<MediaSource, MediaSourceConfig> = {
	ANILIST: {
		id: "anilist",
		name: "AniList",
		types: [
			{ id: "anime", name: "Anime" },
			{ id: "manga", name: "Manga" },
		],
		statusBuckets: ["IN_PROGRESS", "PLANNING", "PAUSED", "DROPPED"],
	},
	TRAKT: {
		id: "trakt",
		name: "Trakt",
		types: [
			{ id: "movies", name: "Movies" },
			{ id: "tv-shows", name: "TV Shows" },
			{ id: "tv-show-seasons", name: "TV Shows - Seasons" },
		],
		statusBuckets: ["IN_PROGRESS", "PLANNING", "PAUSED", "DROPPED"],
	},
	STEAM: {
		id: "steam",
		name: "Steam",
		types: [{ id: "games", name: "Games" }],
		statusBuckets: ["IN_PROGRESS", "PLANNING", "PAUSED", "DROPPED", "OWNED"],
	},
} as const;

export function getMediaSourceConfig(key: string): MediaSourceConfig | undefined {
	const upperKey = key.toUpperCase() as MediaSource;
	return MEDIA_SOURCE_CONFIG[upperKey] ?? undefined;
}
