import { useApi, useApiMutation } from "@/lib/use-api";
import { MediaTypeSettings } from "@/types/responses/media-type-settings-responses";

export function useMediaTypeSettings(source: string, type: string, token?: string) {
	return useApi<MediaTypeSettings>(`/media-type-settings/${source}/${type}`, { token });
}

export function useUpdateMediaTypeSettings(source: string, type: string, token: string) {
	return useApiMutation<MediaTypeSettings, Partial<MediaTypeSettings>>(`/media-type-settings/${source}/${type}`, { token, method: "PATCH" });
}