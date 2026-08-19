import api from "@/lib/axios";
import {
	ApiResponse,
	CreateSupplierRequest,
	DatatableParams,
	PaginatedApiResponse,
	SupplierResponse,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

export const supplierService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<SupplierResponse>> => {
		const response = await api.get<PaginatedApiResponse<SupplierResponse>>(
			"/suppliers",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	createSupplier: async (
		data: CreateSupplierRequest,
	): Promise<ApiResponse<SupplierResponse>> => {
		const response = await api.post<ApiResponse<SupplierResponse>>(
			"/supplier",
			data,
		);

		return response.data;
	},
	updateSupplier: async (
		id: number,
		data: Partial<CreateSupplierRequest>,
	): Promise<ApiResponse<SupplierResponse>> => {
		const response = await api.patch<ApiResponse<SupplierResponse>>(
			`/supplier/${id}`,
			data,
		);

		return response.data;
	},
};
