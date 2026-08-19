import api from "@/lib/axios";
import {
	ApiResponse,
	BranchResponse,
	CreateBranchRequest,
	DatatableParams,
	PaginatedApiResponse,
	UpdateBranchRequest,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

export const branchService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<BranchResponse>> => {
		const response = await api.get<PaginatedApiResponse<BranchResponse>>(
			"/branches",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	/**
	 * The picker list, not the Branches screen.
	 *
	 * Narrowed server-side to the actor's assigned branches and their own
	 * store, so unlike `list()` it cannot return another customer's branches
	 * however it is called. `storeId` is honoured only for the platform
	 * operator, who has no store of their own to be pinned to.
	 */
	options: async (
		storeId?: number,
	): Promise<ApiResponse<BranchResponse[]>> => {
		const response = await api.get<ApiResponse<BranchResponse[]>>(
			"/branches/dropdown",
			{ params: storeId ? { store_id: storeId } : undefined },
		);

		return response.data;
	},
	show: async (id: number): Promise<ApiResponse<BranchResponse>> => {
		const response = await api.get<ApiResponse<BranchResponse>>(
			`/branch/${id}`,
		);

		return response.data;
	},
	create: async (
		data: CreateBranchRequest,
	): Promise<ApiResponse<BranchResponse>> => {
		const response = await api.post<ApiResponse<BranchResponse>>(
			"/branch",
			data,
		);

		return response.data;
	},
	update: async (
		id: number,
		data: UpdateBranchRequest,
	): Promise<ApiResponse<BranchResponse>> => {
		const response = await api.patch<ApiResponse<BranchResponse>>(
			`/branch/${id}`,
			data,
		);

		return response.data;
	},
	assignUser: async (
		branchId: number,
		userId: number,
		isPrimary = false,
	): Promise<ApiResponse<BranchResponse>> => {
		const response = await api.post<ApiResponse<BranchResponse>>(
			`/branch/${branchId}/users`,
			{ user_id: userId, is_primary: isPrimary },
		);

		return response.data;
	},
	unassignUser: async (
		branchId: number,
		userId: number,
	): Promise<ApiResponse<BranchResponse>> => {
		const response = await api.delete<ApiResponse<BranchResponse>>(
			`/branch/${branchId}/users/${userId}`,
		);

		return response.data;
	},
};
