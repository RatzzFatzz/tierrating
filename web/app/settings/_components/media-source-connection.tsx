"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

import Image from "next/image";
import MediaTypeSettingsRow from "@/app/settings/_components/media-type-settings-row";

export default function MediaSourceConnection({
	source,
	types,
	removeConnection,
	isRemovingMediaSource,
	token,
}: {
	source: { id: string; title: string };
	types: { id: string; title: string }[];
	removeConnection: (source: string) => void;
	isRemovingMediaSource: boolean;
	token: string | null;
}) {
	return (
		<Card className="gap-0 overflow-hidden py-0">
			<CardHeader className="flex flex-row items-center gap-3 px-4 py-3">
				<div className="relative size-7 shrink-0">
					<Image src={`/icons/${source.id}.svg`} alt={`${source.title} icon`} fill={true} />
				</div>
				<div className="min-w-0 flex-1 font-bold">{source.title}</div>
				<Button
					type="button"
					variant="outline-destructive"
					onClick={() => removeConnection(source.id)}
					disabled={isRemovingMediaSource}
				>
					<Trash2 />
					Remove
				</Button>
			</CardHeader>
			<CardContent className="px-0 pb-0">
				<div className="overflow-x-auto">
					<div className="grid min-w-[40rem] grid-cols-[minmax(8rem,1fr)_repeat(4,minmax(5.5rem,auto))_2.5rem] items-center gap-2 px-4 pb-2 text-center text-xs font-medium text-muted-foreground">
						<div />
						<div>Pull on Login</div>
						<div>Auto Push</div>
						<div>Public</div>
						<div>Hidden</div>
						<div />
					</div>
					{types.map((entry) => (
						<MediaTypeSettingsRow key={`${source.id}.${entry.id}`} source={source.id} type={entry.id} title={entry.title} token={token} />
					))}
				</div>
			</CardContent>
		</Card>
	);
}
