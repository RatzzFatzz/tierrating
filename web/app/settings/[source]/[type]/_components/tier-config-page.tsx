"use client";

import { useEffect, useState } from "react";
import { ArrowUpDown, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useDefaultTiers, useTiers, useTiersUpdate } from "@/lib/services/tierlist-service";
import { EditableTier, Tier } from "@/types/types";
import { toast } from "sonner";
import { TierConfigBody } from "@/app/settings/[source]/[type]/_components/tier-config-body";

const toApiTiers = (tiers: Tier[]): Tier[] =>
	tiers.map(({ name, score, adjustedScore, color }) => ({ name, score, adjustedScore, color }));

const toEditableTiers = (tiers: Tier[]): EditableTier[] =>
	toApiTiers(tiers).map((tier) => ({ ...tier, id: crypto.randomUUID() }));

export default function TierConfigPage({
	source,
	type,
	serviceName,
	typeName,
	decimals,
}: {
	source: string;
	type: string;
	serviceName: string;
	typeName: string;
	decimals: string;
}) {
	const { user, token } = useAuth();
	const { trigger: updateTiers, isMutating } = useTiersUpdate(source, type, token!);
	const { data: tiersData, mutate: setServerTiers } = useTiers(user!, source, type, token!);
	const { data: defaultTiersData, isValidating: defaultsAreLoading } = useDefaultTiers(source, type, token!);
	const serverTiers = tiersData ?? [];
	const [tiers, setTiers] = useState<EditableTier[]>([]);

	useEffect(() => {
		if (tiersData === undefined) return;
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setTiers(toEditableTiers(tiersData));
	}, [tiersData]);

	const hasChanges = JSON.stringify(toApiTiers(tiers)) !== JSON.stringify(toApiTiers(serverTiers));

	const handleSave = async () => {
		const sortedTiers = [...tiers].sort((a, b) => b.score - a.score);
		const tiersToSave = toApiTiers(sortedTiers);
		try {
			await updateTiers({ tiers: tiersToSave });
			await setServerTiers(tiersToSave, { revalidate: true });
			toast.success("Tier configuration saved.");
		} catch {
			toast.error("Something went wrong while saving tiers.");
		}
	};

	const revertTiers = () => {
		setTiers(toEditableTiers(serverTiers));
	};

	return (
		<div className="mx-auto w-full max-w-5xl px-4 py-6">
			<header className="mb-6">
				<h1 className="text-3xl font-bold">Configure tier list</h1>
				<p className="mt-1 text-sm text-muted-foreground">
					{serviceName} · {typeName}
				</p>
				<p className="mt-3">
					Configure which <i>score</i> should be assigned to which tier. When dropping an item into a new tier their score will be set to{" "}
					<i>adjusted score</i>.
				</p>
				<p className="mt-1 font-medium text-sm flex items-center">
					<ArrowUpDown className="h-3 w-3 mr-1" />
					Tiers are automatically sorted by score in descending order.
				</p>
			</header>
			<TierConfigBody
				tiers={tiers}
				setTiers={setTiers}
				decimals={decimals}
				isLoading={tiersData === undefined}
				isMutating={isMutating}
			/>
			<div className="mt-6 flex flex-wrap justify-end gap-2">
				<Button
					variant="secondary"
					onClick={() => setTiers(toEditableTiers(defaultTiersData ?? []))}
					disabled={defaultTiersData === undefined || defaultsAreLoading || isMutating}
				>
					Restore defaults
				</Button>
				<Button variant="outline" onClick={revertTiers} disabled={!hasChanges || isMutating}>
					<RotateCcw />
					Revert
				</Button>
				<Button onClick={handleSave} disabled={!hasChanges || isMutating}>
					Save Changes
				</Button>
			</div>
		</div>
	);
}
