import api from "@/lib/axios";
import {
	ApiResponse,
	CreateCustomerRequest,
	CustomerResponse,
	DatatableParams,
	PaginatedApiResponse,
	UpdateCustomerRequest,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

export const customerService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<CustomerResponse>> => {
		const response = await api.get<PaginatedApiResponse<CustomerResponse>>(
			"/customers",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	create: async (
		data: CreateCustomerRequest,
	): Promise<ApiResponse<CustomerResponse>> => {
		const response = await api.post<ApiResponse<CustomerResponse>>(
			"/customer",
			data,
		);

		return response.data;
	},
	update: async (
		id: number,
		data: UpdateCustomerRequest,
	): Promise<ApiResponse<CustomerResponse>> => {
		const response = await api.patch<ApiResponse<CustomerResponse>>(
			`/customer/${id}`,
			data,
		);

		return response.data;
	},
};
