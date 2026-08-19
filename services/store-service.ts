import api from "@/lib/axios";
import { ApiResponse, StoreResponse, UpdateStoreRequest } from "@/types";

/**
 * Neither call takes an id, and neither should ever gain one. `/store` resolves
 * the tenant from the bearer token; a `/store/{id}` endpoint would be a
 * cross-tenant read, which is why the backend does not expose one.
 */
export const storeService = {
	get: async (): Promise<ApiResponse<StoreResponse>> => {
		const response = await api.get<ApiResponse<StoreResponse>>("/store");

		return response.data;
	},
	update: async (
		data: UpdateStoreRequest,
	): Promise<ApiResponse<StoreResponse>> => {
		const response = await api.patch<ApiResponse<StoreResponse>>(
			"/store",
			data,
		);

		return response.data;
	},
	uploadLogo: async (logo: File): Promise<ApiResponse<StoreResponse>> => {
		const body = new FormData();
		body.append("logo", logo);

		const response = await api.post<ApiResponse<StoreResponse>>(
			"/store/logo",
			body,
			{ headers: { "Content-Type": "multipart/form-data" } },
		);

		return response.data;
	},
	deleteLogo: async (): Promise<ApiResponse<StoreResponse>> => {
		const response = await api.delete<ApiResponse<StoreResponse>>("/store/logo");

		return response.data;
	},
};
