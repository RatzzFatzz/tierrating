import { useApiMutation } from "@/lib/use-api";
import { LoginResponse } from "@/types/api-responses";
import useSWRMutation from "swr/mutation";
import { ApiRequestError } from "@/types/api-request-error";
import { apiClient } from "@/lib/api-client";

export function useOauth(username: string, source: string, token: string) {
	return useApiMutation<void, { code: string }>(`/auth/oauth/${source}/${username}`, { token });
}

export function useOpenId(username: string, source: string, token: string) {
	return useApiMutation<void, { params: Record<string, string> }>(`/auth/openid/${source}/${username}`, { token });
}

export function useRefreshToken() {
	// direct usage of useSWRMutation to allow usage of token from args; hacky workaround solution until better auth is implemented
	return useSWRMutation<LoginResponse, ApiRequestError, string, { token: string }>(`/auth/refresh`, async (url, { arg }) => {
		return apiClient<LoginResponse>(url, {
			method: "POST",
			token: arg.token,
			body: arg,
		});
	});
}
