"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useMediaTypeSettings, useUpdateMediaTypeSettings } from "@/lib/services/media-type-settings-service";
import { MediaTypeSettings } from "@/types/responses/media-type-settings-responses";
import { toast } from "sonner";

const settingLabels: Record<keyof MediaTypeSettings, string> = {
	loginPull: "Pull on Login",
	autoPush: "Auto Push",
	showPublic: "Public",
	hidden: "Hidden",
};

export default function MediaTypeSettingsRow({
	source,
	type,
	title,
	token,
}: {
	source: string;
	type: string;
	title: string;
	token: string | null;
}) {
	const { data: settings, mutate } = useMediaTypeSettings(source, type, token ?? undefined);
	const { trigger: updateSettings, isMutating } = useUpdateMediaTypeSettings(source, type, token ?? "");

	const toggleSetting = async (setting: keyof MediaTypeSettings, value: boolean) => {
		if (!settings) return;
		const previousSettings = settings;
		const optimisticSettings = { ...settings, [setting]: value };
		await mutate(optimisticSettings, { revalidate: false });

		try {
			const updatedSettings = await updateSettings({ [setting]: value });
			await mutate(updatedSettings, { revalidate: false });
		} catch {
			await mutate(previousSettings, { revalidate: false });
			toast.error(`Unable to update ${settingLabels[setting].toLowerCase()} setting.`);
		}
	};

	return (
		<div className="grid min-w-[40rem] grid-cols-[minmax(8rem,1fr)_repeat(4,minmax(5.5rem,auto))_2.5rem] items-center gap-2 border-t px-4 py-2">
			<div className="font-medium">{title}</div>
			{(Object.keys(settingLabels) as (keyof MediaTypeSettings)[]).map((setting) => (
				<div key={setting} className="flex justify-center">
					<Checkbox
						aria-label={`${settingLabels[setting]} for ${title}`}
						checked={settings?.[setting] ?? false}
						onCheckedChange={(checked) => toggleSetting(setting, checked === true)}
						disabled={!settings || isMutating}
					/>
				</div>
			))}
			<Button variant="ghost" size="icon-sm" asChild>
				<Link href={`/settings/${source}/${type}`} aria-label={`Configure ${title} tierlist`}>
					<ChevronRight />
				</Link>
			</Button>
		</div>
	);
}