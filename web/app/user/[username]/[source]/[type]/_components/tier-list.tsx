"use client";

import React, { startTransition, useEffect, useMemo, useState } from "react";
import { MediaState, TierlistEntry } from "@/types/types";
import { TierlistEntrySkeleton } from "@/components/loading-skeletons/tier-container-skeleton";
import { TierlistEntryCard, TierlistEntryDraggable } from "@/app/user/[username]/[source]/[type]/_components/tierlist-entry-draggable";
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { assignBucketsAndGroupEntries, findBucketIdOfEntry, groupBySingle, sortByName, STATUS_BUCKETS } from "@/lib/mapper/tier-mapper";
import TierContainerDroppable from "@/app/user/[username]/[source]/[type]/_components/tier-container-droppable";
import { toast } from "sonner";
import { useTiers } from "@/lib/services/tierlist-service";
import { useScoreMutation, useTierlistEntries } from "@/lib/services/media-service";
import { useAuth } from "@/contexts/auth-context";
import { LoadingPage } from "@/components/loading-skeletons/loading-page";
import { useSyncStatus } from "@/lib/services/sync-service";
import { SyncStatusResponse } from "@/types/responses/sync-responses";

export default function TierList({
	username,
	source,
	type,
	modificationEnabled,
}: {
	username: string;
	source: string;
	type: string;
	modificationEnabled: boolean;
}) {
	const { token, user, logout } = useAuth();

	const {
		data: syncStatus,
		error: statusError,
		mutate: updateSyncStatus,
		isValidating: statusIsValidating,
	} = useSyncStatus(source, type, { refreshInterval: (latest: SyncStatusResponse) => (latest?.current ? 1000 : 0) }, token!);

	const { trigger: pushEntryUpdate, error, isMutating } = useScoreMutation(username, source, type, token!);
	const { data: tiersData, error: tiersError, isValidating: tiersIsLoading } = useTiers(username, source, type, token!);
	const {
		data: entriesData,
		error: entriesError,
		mutate: entriesMutate,
		isValidating: entriesIsLoading,
	} = useTierlistEntries(username, source, type, token!);
	const isLoading = tiersIsLoading || entriesIsLoading;
	const tiers = useMemo(() => tiersData ?? [], [tiersData]);
	const entries = useMemo(() => entriesData ?? [], [entriesData]);

	const tiersByName = useMemo(() => groupBySingle(tiers, (tier) => tier.name), [tiers]);
	const entriesById = useMemo(() => groupBySingle(entries, (entry) => entry.id), [entries]);

	const initialEntriesByBucketId = useMemo(() => assignBucketsAndGroupEntries(tiers, entries), [tiers, entries]);
	const [entriesByBucketId, setEntriesByBucketId] = useState<Map<string, TierlistEntry[]>>(new Map()); // mutated by user
	const mappingCompleted = entriesByBucketId.size > 0;

	useEffect(() => {
		queueMicrotask(() => {
			setEntriesByBucketId(initialEntriesByBucketId);
		});
	}, [initialEntriesByBucketId]);

	const onDragEnd = async (event: { canceled: any; operation: { source: any; target: any } }) => {
		if (event.canceled) return;

		if (!entriesByBucketId || !tiersByName || !entriesById) {
			toast.error("Error occurred. Please refresh the page!");
			return;
		}

		const { source, target } = event.operation;
		const entryToChange = entriesById.get(source.id);
		const targetTier = tiersByName.get(target.id);
		const targetStatusBucket = STATUS_BUCKETS.find((bucket) => bucket.id === target.id);
		if (!entryToChange || (!targetTier && !targetStatusBucket)) return;

		const sourceBucketId = findBucketIdOfEntry(entriesByBucketId, entryToChange.id);
		if (!sourceBucketId || sourceBucketId === target.id) return; // entry already in desired bucket

		// Rated tiers set the score of the tier, status buckets clear the score and only change the state
		const targetState: MediaState = targetTier ? "COMPLETED" : targetStatusBucket!.state;
		const updatedEntry: TierlistEntry = targetTier
			? { ...entryToChange, tier: targetTier, score: targetTier.adjustedScore, state: targetState }
			: { ...entryToChange, tier: undefined, score: 0, state: targetState };

		updateEntry(sourceBucketId, target.id, updatedEntry);

		startTransition(() => {
			pushEntryUpdate({ id: entryToChange.id, score: updatedEntry.score, state: targetState }).catch((error) => {
				toast.error(`Couldn't update ${entryToChange.title}. Reverted change.\n Error: ${error.message}`);
				updateEntry(target.id, sourceBucketId, entryToChange);
			});
		});
	};

	const updateEntry = (sourceBucketId: string, targetBucketId: string, updatedEntry: TierlistEntry) => {
		console.debug(`${updatedEntry.title}: ${sourceBucketId} -> ${targetBucketId}`);

		setEntriesByBucketId((prevMap) => {
			const newMap = new Map(prevMap);
			if (sourceBucketId !== targetBucketId) {
				// add entry to new bucket
				const targetEntries = [...newMap.get(targetBucketId)!, updatedEntry].sort(sortByName);
				newMap.set(targetBucketId, targetEntries);
				// remove entry from its current bucket
				const updatedEntries = [...newMap.get(sourceBucketId)!.filter((entry) => entry.id !== updatedEntry.id)];
				newMap.set(sourceBucketId, updatedEntries);
				// update element to avoid stale data
				entriesById.set(updatedEntry.id, updatedEntry);
			}
			return newMap;
		});
	};

	if (isLoading && !entriesData && !tiersData) return <LoadingPage />;

	if (tiersError || entriesError) {
		if (tiersError?.status === 404 || entriesError?.status === 404) {
			return <div>Tierlist of user does not exist or is private.</div>;
		}
		return <div>Error occurred while fetching your data. Please try again later. If the error persists contact the server admin.</div>;
	}

	if (!mappingCompleted) {
		return tiers.map((tier) => <TierlistEntrySkeleton key={tier.name} color={tier.color} label={tier.name} />);
	}

	const bucketHasEntries = (bucketId: string) => (entriesByBucketId.get(bucketId)?.length ?? 0) > 0;
	const dragDisabled = !modificationEnabled || syncStatus?.current != null;
	// Status buckets are only rendered when they contain entries, so empty ones can't be drop targets (yet)
	const statusBuckets = STATUS_BUCKETS.filter((bucket) => bucketHasEntries(bucket.id));

	const renderBucket = (bucket: { id: string; label: string; color: string }, classNames: string) => (
		<TierContainerDroppable
			key={bucket.id}
			id={bucket.id}
			label={bucket.label}
			color={bucket.color}
			classNames={classNames}
			disabled={dragDisabled}
		>
			{(entriesByBucketId.get(bucket.id) ?? []).map((entry) => (
				<TierlistEntryDraggable key={entry.id} entry={entry} disabled={dragDisabled} />
			))}
		</TierContainerDroppable>
	);

	return (
		<DragDropProvider onDragEnd={onDragEnd}>
			{tiers.map((tier, index) =>
				renderBucket(
					{ id: tier.name, label: tier.name, color: tier.color },
					(index == 0 ? "rounded-t-2xl " : "") + (index == tiers.length - 1 ? "rounded-b-2xl" : "")
				)
			)}
			{statusBuckets.map((bucket) => renderBucket(bucket, "rounded-2xl mt-2"))}
			<DragOverlay>
				{(source) => (
					// @ts-expect-error - Type mismatch in drag overlay source data
					<TierlistEntryCard key={source.id} entry={entriesById.get(source.id)} />
				)}
			</DragOverlay>
		</DragDropProvider>
	);
}
