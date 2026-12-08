import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export default function MediaSourceLoginButton({ title, path, source }: { title: string; path: string; source: string }) {
	return (
		<Card className="gap-0 py-0">
			<CardContent className="flex items-center gap-3 px-4 py-3">
				<div className="relative size-7 shrink-0">
					<Image src={`/icons/${source}.svg`} alt={`${title} icon`} fill={true} />
				</div>
				<div className="min-w-0 flex-1 font-bold">{title}</div>
				<Button variant="secondary" asChild>
					<Link href={path}>Connect</Link>
				</Button>
			</CardContent>
		</Card>
	);
}
