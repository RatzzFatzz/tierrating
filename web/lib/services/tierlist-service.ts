import { Tier } from "@/types/types";
import { useApi, useApiMutation } from "@/lib/use-api";

export function useTiers(username: string, source: string, type: string, token?: string) {
	return useApi<Tier[]>(`/tierlist/${username}/${source}/${type}`, { token });
}

export function useDefaultTiers(source: string, type: string, token?: string) {
	return useApi<Tier[]>(`/tierlist/${source}/${type}/defaults`, { token });
}

export function useTiersUpdate(source: string, type: string, token: string) {
	return useApiMutation<void, { tiers: Tier[] }>(`/tierlist/${source}/${type}`, { token, method: "PUT" });
}
