import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ButtonGroup } from "@/components/ui/button-group";
import { Settings } from "lucide-react";

export default function ThirdPartyConnectedButton({
	service,
	type,
	title,
	username,
}: {
	service: string;
	type: string;
	title: string;
	username: string;
}) {
	return (
		<ButtonGroup className={"w-full flex"}>
			<Button variant="outline" className={"grow"}>
				<Link href={`/user/${username}/${service}/${type}`} className="w-full">
					<div className="text-center">{title}</div>
				</Link>
			</Button>

			<Button variant="outline" asChild>
				<Link href={`/settings/${service}/${type}`} aria-label={`Configure ${service} ${type} tiers`}>
					<Settings />
				</Link>
			</Button>
		</ButtonGroup>
	);
}
