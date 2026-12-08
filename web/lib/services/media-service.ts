import { TierlistEntry } from "@/types/types";
import { useApi, useApiMutation } from "@/lib/use-api";

export function useTierlistEntries(username: string, source: string, type: string, token?: string) {
	return useApi<TierlistEntry[]>(`/media/${username}/${source}/${type}`, { token });
}

export function useScoreMutation(username: string, source: string, type: string, token: string) {
	return useApiMutation<void, { id: string; score: number; state: string }>(`/media/${username}/${source}/${type}/update`, { token });
}

export function useMediaSourceDataPull(username: string, source: string, type: string, token: string) {
	return useApiMutation<void, void>(`/data/pull/${username}/${source}/${type}`, { token });
}
