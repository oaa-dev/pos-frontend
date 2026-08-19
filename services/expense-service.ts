import api from "@/lib/axios";
import {
	ApiResponse,
	CreateStoreExpenseRequest,
	DatatableParams,
	ExpenseCategoryResponse,
	ExpenseSummary,
	PaginatedApiResponse,
	StoreExpenseResponse,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

export const expenseService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<StoreExpenseResponse>> => {
		const response = await api.get<PaginatedApiResponse<StoreExpenseResponse>>(
			"/expenses",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	categories: async (
		storeId?: number,
	): Promise<ApiResponse<ExpenseCategoryResponse[]>> => {
		const response = await api.get<ApiResponse<ExpenseCategoryResponse[]>>(
			"/expense-categories",
			{ params: { store_id: storeId } },
		);

		return response.data;
	},
	create: async (
		data: CreateStoreExpenseRequest,
	): Promise<ApiResponse<StoreExpenseResponse>> => {
		const response = await api.post<ApiResponse<StoreExpenseResponse>>(
			"/expense",
			data,
		);

		return response.data;
	},
	approve: async (
		id: number,
		storeId?: number,
	): Promise<ApiResponse<StoreExpenseResponse>> => {
		const response = await api.post<ApiResponse<StoreExpenseResponse>>(
			`/expense/${id}/approve`,
			{ store_id: storeId },
		);

		return response.data;
	},
	summary: async (
		branchId: number,
		from?: string,
		to?: string,
		storeId?: number,
	): Promise<ApiResponse<ExpenseSummary>> => {
		const response = await api.get<ApiResponse<ExpenseSummary>>(
			`/expenses/branch/${branchId}/summary`,
			{ params: { from, to, store_id: storeId } },
		);

		return response.data;
	},
};
