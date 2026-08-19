import api from "@/lib/axios";
import { toFilterParams } from "@/lib/query-params";
import {
	AddStoreOwnerRequest,
	AddStoreOwnerResponse,
	ApiResponse,
	CreateStoreRequest,
	DatatableParams,
	PaginatedApiResponse,
	StoreResponse,
	UpdateManagedStoreRequest,
} from "@/types";

/**
 * Managing *other people's* stores — plural `/stores`, guarded by `stores.*`.
 *
 * Not to be confused with `store-service.ts`, which is a store's own owner
 * reading her own record from the id-less `/store`.
 */
export const storeManagementService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<StoreResponse>> => {
		const response = await api.get<PaginatedApiResponse<StoreResponse>>(
			"/stores",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	show: async (id: number): Promise<ApiResponse<StoreResponse>> => {
		const response = await api.get<ApiResponse<StoreResponse>>(
			`/stores/${id}`,
		);

		return response.data;
	},
	create: async (
		data: CreateStoreRequest,
	): Promise<ApiResponse<StoreResponse>> => {
		const response = await api.post<ApiResponse<StoreResponse>>(
			"/stores",
			data,
		);

		return response.data;
	},
	update: async (
		id: number,
		data: UpdateManagedStoreRequest,
	): Promise<ApiResponse<StoreResponse>> => {
		const response = await api.patch<ApiResponse<StoreResponse>>(
			`/stores/${id}`,
			data,
		);

		return response.data;
	},
	close: async (id: number): Promise<ApiResponse<null>> => {
		const response = await api.delete<ApiResponse<null>>(`/stores/${id}`);

		return response.data;
	},
	addOwner: async (
		id: number,
		data: AddStoreOwnerRequest,
	): Promise<ApiResponse<AddStoreOwnerResponse>> => {
		const response = await api.post<ApiResponse<AddStoreOwnerResponse>>(
			`/stores/${id}/owner`,
			data,
		);

		return response.data;
	},
	uploadLogo: async (
		id: number,
		logo: File,
	): Promise<ApiResponse<StoreResponse>> => {
		const body = new FormData();
		body.append("logo", logo);

		const response = await api.post<ApiResponse<StoreResponse>>(
			`/stores/${id}/logo`,
			body,
			{ headers: { "Content-Type": "multipart/form-data" } },
		);

		return response.data;
	},
	deleteLogo: async (id: number): Promise<ApiResponse<StoreResponse>> => {
		const response = await api.delete<ApiResponse<StoreResponse>>(
			`/stores/${id}/logo`,
		);

		return response.data;
	},
};
