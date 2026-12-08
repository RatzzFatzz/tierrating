import TierListPage from "@/app/user/[username]/[source]/[type]/_components/tier-list-page";
import { getMediaSourceConfig } from "@/lib/config/media-source-config";
import { notFound } from "next/navigation";

export default async function MediaSourceTypeTierlist({ params }: { params: Promise<{ username: string; source: string; type: string }> }) {
	const { username, source, type } = await params;
	console.log(username, source, type);

	const mediaSource = getMediaSourceConfig(source);
	const mediaType = mediaSource?.types.find((t) => t.id === type);
	if (!mediaSource || !mediaType) notFound();
	const title = `${mediaSource.name} ${mediaType.name} Tierlist`;

	return <TierListPage title={title} username={username} source={source} type={type} />;
}
