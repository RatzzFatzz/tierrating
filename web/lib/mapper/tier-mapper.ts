import { MediaState, Tier, TierlistEntry } from "@/types/types";
import { getMediaSourceConfig } from "@/lib/config/media-source-config";

export interface StatusBucket {
	id: string;
	state: MediaState;
	label: string;
	color: string;
}

// Canonical definition of all status buckets: label and color
export const STATUS_BUCKETS: StatusBucket[] = [
	{ id: "status:IN_PROGRESS", state: "IN_PROGRESS", label: "In Progress", color: "#7FDF7F" },
	{ id: "status:PLANNING", state: "PLANNING", label: "Planning", color: "#7FBFFF" },
	{ id: "status:PAUSED", state: "PAUSED", label: "Paused", color: "#FFDF7F" },
	{ id: "status:DROPPED", state: "DROPPED", label: "Dropped", color: "#FF7F7F" },
	{ id: "status:OWNED", state: "OWNED", label: "Owned", color: "#E6E6E6" },
];

// The per-source config defines which buckets exist and in which order they are displayed
export function getStatusBuckets(source: string): StatusBucket[] {
	const states = getMediaSourceConfig(source)?.statusBuckets;
	if (!states) return STATUS_BUCKETS;
	return states.map((state) => STATUS_BUCKETS.find((bucket) => bucket.state === state)!);
}

/**
 * Groups entries into their buckets. Rated tiers contain all entries without a status bucket state
 * (e.g. completed entries or entries with a state the source doesn't support), everything else is
 * grouped by its status. Status buckets are only added to the map when they contain entries.
 */
export function assignBucketsAndGroupEntries(
	tiers: Tier[],
	entries: TierlistEntry[],
	statusBuckets: StatusBucket[]
): Map<string, TierlistEntry[]> {
	const bucketIdByState = new Map(statusBuckets.map((bucket) => [bucket.state, bucket.id]));
	const entriesByBucket = new Map<string, TierlistEntry[]>();
	tiers.forEach((tier) => entriesByBucket.set(tier.name, []));

	const ratedEntries: TierlistEntry[] = [];
	entries.forEach((entry) => {
		const bucketId = entry.state ? bucketIdByState.get(entry.state) : undefined;
		if (bucketId) {
			const bucketEntries = entriesByBucket.get(bucketId) ?? [];
			bucketEntries.push(entry);
			entriesByBucket.set(bucketId, bucketEntries);
		} else {
			ratedEntries.push(entry);
		}
	});

	assignTiersAndGroupEntriesByTier(tiers, ratedEntries).forEach((tierEntries, tierName) => entriesByBucket.set(tierName, tierEntries));

	statusBuckets.forEach((bucket) => {
		const bucketEntries = entriesByBucket.get(bucket.id);
		if (bucketEntries) entriesByBucket.set(bucket.id, bucketEntries.sort(sortByName));
	});

	return entriesByBucket;
}

export function findBucketIdOfEntry(entriesByBucket: Map<string, TierlistEntry[]>, entryId: string): string | undefined {
	for (const [bucketId, bucketEntries] of entriesByBucket) {
		if (bucketEntries.some((entry) => entry.id === entryId)) return bucketId;
	}
	return undefined;
}

export function assignTiersAndGroupEntriesByTier(tiers: Tier[], entries: TierlistEntry[]): Map<string, TierlistEntry[]> {
	if (!tiers || tiers.length <= 0 || !entries || entries.length <= 0) return new Map<string, TierlistEntry[]>();

	// Proper order (sorted descending by score) is assured by the server
	let itemsIndex = 0;
	let tiersIndex = 0;
	let positionIndex = 0;

	const entriesByTier = new Map<string, TierlistEntry[]>();
	tiers.forEach((tier) => entriesByTier.set(tier.name, []));

	while (itemsIndex < entries.length && tiersIndex < tiers.length) {
		if (entries[itemsIndex].score >= tiers[tiersIndex].score) {
			entries[itemsIndex].tier = tiers[tiersIndex];
			entries[itemsIndex].index = positionIndex;

			if (entriesByTier.has(tiers[tiersIndex].name)) {
				const currentEntries = entriesByTier.get(tiers[tiersIndex].name)!;
				entriesByTier.set(tiers[tiersIndex].name, [...currentEntries, entries[itemsIndex]]);
			}

			positionIndex++;
			itemsIndex++;
		} else {
			tiersIndex++;
			positionIndex = 0;
		}
	}

	Array.from(entriesByTier.keys()).forEach((key) => entriesByTier.set(key, entriesByTier.get(key)!.sort(sortByName)));

	return entriesByTier;
}

export function groupBySingle<T, K>(arr: T[], key: (i: T) => K): Map<K, T> {
	const map = new Map<K, T>();
	arr.forEach((elem) => map.set(key(elem), elem));
	return map;
}

export function sortByName(a: TierlistEntry, b: TierlistEntry) {
	const textA = a.title.toLowerCase();
	const textB = b.title.toLowerCase();
	return textA < textB ? -1 : textA > textB ? 1 : 0;
}
