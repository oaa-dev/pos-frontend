import api from "@/lib/axios";
import { toFilterParams } from "@/lib/query-params";
import {
	ApiResponse,
	CreateDiscountTypeRequest,
	DatatableParams,
	DiscountTypeResponse,
	PaginatedApiResponse,
	UpdateDiscountTypeRequest,
} from "@/types";

export const discountService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<DiscountTypeResponse>> => {
		const response = await api.get<PaginatedApiResponse<DiscountTypeResponse>>(
			"/discount-types",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	create: async (
		data: CreateDiscountTypeRequest,
	): Promise<ApiResponse<DiscountTypeResponse>> => {
		const response = await api.post<ApiResponse<DiscountTypeResponse>>(
			"/discount-type",
			data,
		);

		return response.data;
	},
	update: async (
		id: number,
		data: UpdateDiscountTypeRequest,
	): Promise<ApiResponse<DiscountTypeResponse>> => {
		const response = await api.patch<ApiResponse<DiscountTypeResponse>>(
			`/discount-type/${id}`,
			data,
		);

		return response.data;
	},
	remove: async (id: number): Promise<ApiResponse<null>> => {
		const response = await api.delete<ApiResponse<null>>(
			`/discount-type/${id}`,
		);

		return response.data;
	},
};
