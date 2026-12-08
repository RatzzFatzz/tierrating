import { useApi } from "@/lib/use-api";
import { MediaSourceInfoResponse } from "@/types/api-responses";

export function useMediaSourceInfo(disabled: boolean, source: string, token?: string) {
	return useApi<MediaSourceInfoResponse>(!disabled ? `/info/${source}` : null, { token });
}

export function useMediaSources(token?: string) {
	return useApi<string[]>(`/info/sources`, { token });
}
