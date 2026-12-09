import { Tier, TierlistEntry } from "@/types/types";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useDraggable } from "@dnd-kit/react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@/components/ui/context-menu";
import { StatusBucket } from "@/lib/mapper/tier-mapper";

export function TierlistEntryDraggable({
	entry,
	disabled,
	tiers,
	statusBuckets,
	onMove,
}: {
	entry: TierlistEntry;
	disabled: boolean;
	tiers: Tier[];
	statusBuckets: StatusBucket[];
	onMove: (entry: TierlistEntry, bucketId: string) => void;
}) {
	const { ref } = useDraggable({
		id: entry.id,
		disabled: disabled,
	});

	const currentBucketId = entry.tier?.name ?? statusBuckets.find((bucket) => bucket.state === entry.state)?.id;

	const renderBucketItem = (bucket: { id: string; label: string; color: string }) => (
		<ContextMenuItem key={bucket.id} onClick={() => onMove(entry, bucket.id)} disabled={bucket.id === currentBucketId}>
			<span className={"size-3 shrink-0 rounded-xs border border-border/60"} style={{ backgroundColor: bucket.color }} />
			{bucket.label}
		</ContextMenuItem>
	);

	return (
		<ContextMenu>
			<ContextMenuTrigger asChild disabled={disabled}>
				<div ref={ref}>
					<TierlistEntryCard entry={entry} />
				</div>
			</ContextMenuTrigger>
			<ContextMenuContent className="w-44">
				{tiers.map((tier) => renderBucketItem({ id: tier.name, label: tier.name, color: tier.color }))}
				<ContextMenuSeparator />
				{statusBuckets.map((bucket) => renderBucketItem(bucket))}
			</ContextMenuContent>
		</ContextMenu>
	);
}

export function TierlistEntryCard({ entry }: { entry: TierlistEntry }) {
	return (
		<div
			className={cn(
				"w-20 h-36 flex flex-col items-center justify-center",
				"bg-card border border-border/40 rounded-md shadow-sm cursor-move"
			)}
		>
			<div className="relative w-full h-full">
				<Image src={entry.cover} alt={entry.title} fill unoptimized={true} className="object-cover rounded-t-md" sizes="80px" />
			</div>
			<Tooltip delayDuration={500}>
				<TooltipTrigger asChild>
					<div className="text-xs line-clamp-2 h-11 w-full text-center p-1 text-foreground">{entry.title}</div>
				</TooltipTrigger>
				<TooltipContent side={"bottom"}>{entry.title}</TooltipContent>
			</Tooltip>
		</div>
	);
}
