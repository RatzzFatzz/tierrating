import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ButtonGroup } from "@/components/ui/button-group";
import { Settings } from "lucide-react";

export default function MediaSourceConnectedButton({
	source,
	type,
	title,
	username,
}: {
	source: string;
	type: string;
	title: string;
	username: string;
}) {
	return (
		<ButtonGroup className={"w-full flex"}>
			<Button variant="outline" className={"grow"}>
				<Link href={`/user/${username}/${source}/${type}`} className="w-full">
					<div className="text-center">{title}</div>
				</Link>
			</Button>

			<Button variant="outline" asChild>
				<Link href={`/settings/${source}/${type}`} aria-label={`Configure ${source} ${type} tiers`}>
					<Settings />
				</Link>
			</Button>
		</ButtonGroup>
	);
}
