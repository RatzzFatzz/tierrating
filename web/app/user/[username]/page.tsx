"use client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import React, { useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useParams } from "next/navigation";
import { LoadingPage } from "@/components/loading-skeletons/loading-page";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TierlistLink } from "@/app/user/[username]/[source]/_components/tierlist-link";
import { useUser } from "@/lib/services/user-service";

export default function Profile() {
	const params = useParams<{ username: string }>();
	const username: string = params.username;

	const { token, logout, user } = useAuth();
	const { data, error, isValidating } = useUser(username, token!);

	useEffect(() => {
		if (error?.status === 401 || error?.status === 403) {
			logout();
		}
	}, [error, logout]);

	if (isValidating) return <LoadingPage />;

	if (error) return null;
	const userData = data!;

	return (
		<div className="flex min-h-screen -mt-24 items-center justify-center px-4">
			<Card
				className={cn(
					"w-full max-w-md",
					"flex flex-col rounded-2xl",
					"bg-card/60 backdrop-blur-sm border border-border/100 shadow-lg"
				)}
			>
				<CardHeader className="flex flex-row items-center text-center pb-6">
					<Avatar className="h-24 w-24 border-2 border-border/50 shadow-md">
						{/*<AvatarImage src={"/avatar.svg"} alt={username}/>*/}
						<AvatarFallback>{username.charAt(0)}</AvatarFallback>
					</Avatar>
					<div className="p-3">
						<h1 className="text-2xl font-bold">{userData["username"]}</h1>
						{/*<p className="text-muted-foreground mt-1">{userResponse["bio"]}</p>*/}
					</div>
				</CardHeader>

				<CardContent className="space-y-4">
					{userData.connectedMediaSources.length == 0 && user && user === username && (
						<div>
							You have no media sources connected yet. Go to{" "}
							<a className={"font-bold"} href={"/settings"}>
								settings
							</a>{" "}
							and configure them.
						</div>
					)}
					{userData.connectedMediaSources.length == 0 && (!user || user !== username) && (
						<div>This user does not have any media sources configured yet.</div>
					)}
					<div className="grid columns-1 gap-4">
						{userData.connectedMediaSources.includes("ANILIST") && (
							<TierlistLink source={"anilist"} type={"anime"} title={"Anime"} username={userData.username} />
						)}
						{userData.connectedMediaSources.includes("ANILIST") && (
							<TierlistLink source={"anilist"} type={"manga"} title={"Manga"} username={userData.username} />
						)}
						{userData.connectedMediaSources.includes("TRAKT") && (
							<TierlistLink source={"trakt"} type={"movies"} title={"Movies"} username={userData.username} />
						)}
						{userData.connectedMediaSources.includes("TRAKT") && (
							<TierlistLink source={"trakt"} type={"tv-shows"} title={"TV Shows"} username={userData.username} />
						)}
						{userData.connectedMediaSources.includes("TRAKT") && (
							<TierlistLink
								source={"trakt"}
								type={"tv-show-seasons"}
								title={"TV Shows - Seasons"}
								username={userData.username}
							/>
						)}
						{userData.connectedMediaSources.includes("STEAM") && (
							<TierlistLink source={"steam"} type={"games"} title={"Games"} username={userData.username} />
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
