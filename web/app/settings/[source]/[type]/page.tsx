import TierConfigPage from "@/app/settings/[source]/[type]/_components/tier-config-page";
import { getMediaSourceConfig } from "@/lib/config/media-source-config";
import { notFound } from "next/navigation";

export default async function TierConfig({ params }: { params: Promise<{ source: string; type: string }> }) {
	const { source, type } = await params;
	const mediaSource = getMediaSourceConfig(source);
	const mediaType = mediaSource?.types.find((configuredType) => configuredType.id === type);

	if (!mediaSource || !mediaType) notFound();

	return <TierConfigPage source={source} type={type} sourceName={mediaSource.name} typeName={mediaType.name} />;
}