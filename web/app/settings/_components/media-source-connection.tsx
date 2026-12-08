"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

import Image from "next/image";
import MediaSourceConnectedButton from "@/app/settings/_components/media-source-connected-button";

export default function MediaSourceConnection({
	source,
	types,
	removeConnection,
	isRemovingMediaSource,
	username,
	token,
	logout,
}: {
	source: { id: string; title: string };
	types: { id: string; title: string }[];
	removeConnection: (source: string) => void;
	isRemovingMediaSource: boolean;
	username: string;
	token: string | null;
	logout: () => void;
}) {
	return (
		<Card className={"gap-1 py-4"}>
			<CardHeader className={"h-9 px-4"}>
				<div className={"w-full flex gap-2 items-center"}>
					<div className="relative size-7">
						<Image src={`/icons/${source.id}.svg`} alt={`${source.id} icon`} fill={true} />
					</div>
					<div className={"w-full font-bold content-center"}>{source.title}</div>
					<Button type={"submit"} variant={"ghost"} onClick={() => removeConnection(source.id)} disabled={isRemovingMediaSource}>
						<X></X>
					</Button>
				</div>
			</CardHeader>
			<CardContent className={"grid gap-1"}>
				{types.map((entry) => (
					<MediaSourceConnectedButton
						key={source.id + "." + entry.id}
						source={source.id}
						type={entry.id}
						title={entry.title}
						username={username}
					/>
				))}
			</CardContent>
		</Card>
	);
}
