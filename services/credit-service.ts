import api from "@/lib/axios";
import {
	ApiResponse,
	CreditStatementResponse,
	CreditTransactionResponse,
	DatatableParams,
	PaginatedApiResponse,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

export const creditService = {
	transactions: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<CreditTransactionResponse>> => {
		const response = await api.get<
			PaginatedApiResponse<CreditTransactionResponse>
		>("/credit/transactions", { params: toFilterParams(params) });

		return response.data;
	},

	/** Ledger, aging, and overdue rows — what you show a suki who disputes. */
	statement: async (
		customerId: number,
		storeId?: number,
	): Promise<ApiResponse<CreditStatementResponse>> => {
		const response = await api.get<ApiResponse<CreditStatementResponse>>(
			`/credit/customer/${customerId}/statement`,
			{ params: { store_id: storeId } },
		);

		return response.data;
	},

	collect: async (
		customerId: number,
		amount: number,
		branchId?: number,
		note?: string,
		storeId?: number,
	): Promise<ApiResponse<CreditTransactionResponse>> => {
		const response = await api.post<ApiResponse<CreditTransactionResponse>>(
			`/credit/customer/${customerId}/collect`,
			{ amount, branch_id: branchId, note, store_id: storeId },
		);

		return response.data;
	},

	writeOff: async (
		customerId: number,
		amount: number,
		note: string,
		approvalPin: string,
		storeId?: number,
	): Promise<ApiResponse<CreditTransactionResponse>> => {
		const response = await api.post<ApiResponse<CreditTransactionResponse>>(
			`/credit/customer/${customerId}/writeoff`,
			{ amount, note, approval_pin: approvalPin, store_id: storeId },
		);

		return response.data;
	},
};
