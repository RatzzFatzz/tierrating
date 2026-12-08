export interface MediaSourceConfig {
	id: string;
	name: string;
	types: MediaSourceTypeConfig[];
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
	},
	TRAKT: {
		id: "trakt",
		name: "Trakt",
		types: [
			{ id: "movies", name: "Movies" },
			{ id: "tv-shows", name: "TV Shows" },
			{ id: "tv-show-seasons", name: "TV Shows - Seasons" },
		],
	},
	STEAM: {
		id: "steam",
		name: "Steam",
		types: [{ id: "games", name: "Games" }],
	},
} as const;

export function getMediaSourceConfig(key: string): MediaSourceConfig | undefined {
	const upperKey = key.toUpperCase() as MediaSource;
	return MEDIA_SOURCE_CONFIG[upperKey] ?? undefined;
}
