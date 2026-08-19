import api from "@/lib/axios";
import { toFilterParams } from "@/lib/query-params";
import {
	ApiResponse,
	CreateUserRequest,
	DatatableParams,
	PaginatedApiResponse,
	ResetUserPasswordRequest,
	UpdateUserProfileRequest,
	UpdateUserRequest,
	UserResponse,
} from "@/types";

export const userService = {
	/**
	 * Built with `toFilterParams`, not by hand.
	 *
	 * This used to spread `params.filters` itself and never read
	 * `params.storeId` — so the store the users page computes was dropped
	 * before the request left, `/users` went out unfiltered, and an owner saw
	 * every customer's staff. Nothing failed; the page simply asked for a
	 * narrowing the service did not know how to send.
	 */
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<UserResponse>> => {
		const response = await api.get<PaginatedApiResponse<UserResponse>>(
			"/users",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	show: async (id: number): Promise<ApiResponse<UserResponse>> => {
		const response = await api.get<ApiResponse<UserResponse>>(`/user/${id}`);

		return response.data;
	},
	create: async (
		data: CreateUserRequest,
	): Promise<ApiResponse<UserResponse>> => {
		const response = await api.post<ApiResponse<UserResponse>>("/user", data);

		return response.data;
	},
	update: async (
		id: number,
		data: UpdateUserRequest,
	): Promise<ApiResponse<UserResponse>> => {
		const response = await api.patch<ApiResponse<UserResponse>>(
			`/user/${id}`,
			data,
		);

		return response.data;
	},
	updateProfile: async (
		id: number,
		data: UpdateUserProfileRequest,
	): Promise<ApiResponse<UserResponse["profile"]>> => {
		const response = await api.patch<ApiResponse<UserResponse["profile"]>>(
			`/users/${id}/profile`,
			data,
		);

		return response.data;
	},
	resetPassword: async (
		id: number,
		data: ResetUserPasswordRequest,
	): Promise<ApiResponse<void>> => {
		const response = await api.patch<ApiResponse<void>>(
			`/user/${id}/password`,
			data,
		);

		return response.data;
	},
	uploadPhoto: async (
		id: number,
		photo: File,
	): Promise<ApiResponse<UserResponse>> => {
		const body = new FormData();
		body.append("photo", photo);

		const response = await api.post<ApiResponse<UserResponse>>(
			`/user/${id}/photo`,
			body,
			{ headers: { "Content-Type": "multipart/form-data" } },
		);

		return response.data;
	},
	deletePhoto: async (id: number): Promise<ApiResponse<UserResponse>> => {
		const response = await api.delete<ApiResponse<UserResponse>>(
			`/user/${id}/photo`,
		);

		return response.data;
	},
	// There is deliberately no delete: the API exposes no DELETE /user/{id}.
	// Deactivating a user goes through updateStatus instead.
	updateStatus: async (
		id: number,
		status: string,
	): Promise<ApiResponse<UserResponse>> => {
		const response = await api.patch<ApiResponse<UserResponse>>(
			`/user/${id}/status`,
			{ status: status },
		);

		return response.data;
	},
};
