"use client";

import { useAuth } from "@/contexts/auth-context";
import { useState } from "react";
import { LoadingDiv } from "@/components/loading-skeletons/loading-page";
import MediaSourceLoginButton from "@/app/settings/_components/media-source-login-button";
import MediaSourceConnection from "@/app/settings/_components/media-source-connection";
import { useRemoveMediaSource, useUser } from "@/lib/services/user-service";
import { getMediaSourceConfig, MediaSourceConfig as MediaSourceConfigType } from "@/lib/config/media-source-config";
import { toast } from "sonner";
import { useMediaSources } from "@/lib/services/media-source-info-service";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircleIcon } from "lucide-react";

export default function MediaSourceConfig() {
	const { user, token, logout } = useAuth();
	const [isRemovingMediaSource, setIsRemovingMediaSource] = useState(false);
	const { data: userData, error: userError, isValidating: isValidatingUser, mutate: reloadUser } = useUser(user!, token!);
	const { data: mediaSources, error: mediaSourcesError, isValidating: isValidatingMediaSources } = useMediaSources(token!);
	const { trigger: removeConnection } = useRemoveMediaSource(user!, token!);
	const isValidating: boolean = (isValidatingUser || isValidatingMediaSources) && (!userData || !mediaSources);

	const removeMediaSource = (source: string) => {
		removeConnection({ source })
			.then(() => {
				reloadUser();
			})
			.catch((error) => {
				toast.error(`Error occurred deleting ${source} connection. Please try again later.`);
			});
	};

	if (isValidating) return <LoadingDiv className={"min-h-30"} />;

	if (userError || mediaSourcesError) return (
		<Alert variant="destructive" className="max-w-md">
			<AlertCircleIcon />
			<AlertTitle>Error occured</AlertTitle>
			<AlertDescription>Can&#39;t load configured media sources. Please try again later.</AlertDescription>
		</Alert>
	);

	const connectedMediaSources: MediaSourceConfigType[] = userData!.connectedMediaSources.map((source) => getMediaSourceConfig(source)!);
	const availableMediaSources: MediaSourceConfigType[] = mediaSources!
		.filter((source) => !userData!.connectedMediaSources.includes(source))
		.map((source) => getMediaSourceConfig(source)!);

	return (
		<div className={"w-full grid gap-2"}>
			{availableMediaSources &&
				availableMediaSources.length > 0 &&
				availableMediaSources.map((source) => (
					<MediaSourceLoginButton
						key={source.id}
						title={`Connect ${source.name}`}
						path={`/auth/${source.id}`}
						source={source.id}
					/>
				))}
			{connectedMediaSources &&
				connectedMediaSources.length > 0 &&
				connectedMediaSources.map((source) => (
					<MediaSourceConnection
						key={source.id}
						source={{ id: source.id, title: source.name }}
						types={source.types.map((type) => ({ id: type.id, title: type.name }))}
						removeConnection={removeMediaSource}
						isRemovingMediaSource={isRemovingMediaSource}
						username={user!}
						token={token}
						logout={logout}
					/>
				))}
		</div>
	);
}
