import TierConfigPage from "@/app/settings/[source]/[type]/_components/tier-config-page";
import { getServiceConfig } from "@/lib/config/third-party-services-config";
import { notFound } from "next/navigation";

export default async function TierConfig({ params }: { params: Promise<{ source: string; type: string }> }) {
	const { source, type } = await params;
	const service = getServiceConfig(source);
	const mediaType = service?.types.find((configuredType) => configuredType.id === type);

	if (!service || !mediaType) notFound();

	return (
		<TierConfigPage
			source={source}
			type={type}
			serviceName={service.name}
			typeName={mediaType.name}
			decimals={service.scoreDecimal}
		/>
	);
}