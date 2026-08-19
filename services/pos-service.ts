import api from "@/lib/axios";
import {
	ApiResponse,
	CashDrawerSessionResponse,
	CashMovementType,
	CreateSaleRequest,
	DatatableParams,
	PaginatedApiResponse,
	SaleResponse,
	SaleSuspensionResponse,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

export const posService = {
	// --- sales ---------------------------------------------------------------

	listSales: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<SaleResponse>> => {
		const response = await api.get<PaginatedApiResponse<SaleResponse>>(
			"/sales",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	showSale: async (id: number): Promise<ApiResponse<SaleResponse>> => {
		const response = await api.get<ApiResponse<SaleResponse>>(`/sale/${id}`);

		return response.data;
	},
	/**
	 * Idempotent on `uuid`. A repeat returns 200 with the original sale rather
	 * than charging again, so retrying a timed-out submit is safe.
	 */
	createSale: async (
		data: CreateSaleRequest,
	): Promise<ApiResponse<SaleResponse>> => {
		const response = await api.post<ApiResponse<SaleResponse>>("/sale", data);

		return response.data;
	},
	voidSale: async (
		id: number,
		reason: string,
		approvalPin: string,
	): Promise<ApiResponse<SaleResponse>> => {
		const response = await api.post<ApiResponse<SaleResponse>>(
			`/sale/${id}/void`,
			{ reason, approval_pin: approvalPin },
		);

		return response.data;
	},

	// --- shifts --------------------------------------------------------------

	currentShift: async (
		branchId: number,
	): Promise<ApiResponse<CashDrawerSessionResponse | null>> => {
		const response = await api.get<
			ApiResponse<CashDrawerSessionResponse | null>
		>(`/shifts/branch/${branchId}/current`);

		return response.data;
	},
	openShift: async (
		branchId: number,
		openingFloat: number,
	): Promise<ApiResponse<CashDrawerSessionResponse>> => {
		const response = await api.post<ApiResponse<CashDrawerSessionResponse>>(
			"/shift/open",
			{ branch_id: branchId, opening_float: openingFloat },
		);

		return response.data;
	},
	closeShift: async (
		sessionId: number,
		countedCash: number,
		notes?: string,
	): Promise<ApiResponse<CashDrawerSessionResponse>> => {
		const response = await api.post<ApiResponse<CashDrawerSessionResponse>>(
			`/shift/${sessionId}/close`,
			{ closing_counted: countedCash, closing_notes: notes },
		);

		return response.data;
	},
	recordCashMovement: async (
		sessionId: number,
		type: CashMovementType,
		amount: number,
		reason?: string,
	): Promise<ApiResponse<CashDrawerSessionResponse>> => {
		const response = await api.post<ApiResponse<CashDrawerSessionResponse>>(
			`/shift/${sessionId}/cash-movement`,
			{ type, amount, reason },
		);

		return response.data;
	},

	// --- suspensions ---------------------------------------------------------

	listSuspensions: async (
		branchId: number,
	): Promise<ApiResponse<SaleSuspensionResponse[]>> => {
		const response = await api.get<ApiResponse<SaleSuspensionResponse[]>>(
			`/suspensions/branch/${branchId}`,
		);

		return response.data;
	},
	suspend: async (
		branchId: number,
		payload: SaleSuspensionResponse["payload"],
		label?: string,
	): Promise<ApiResponse<SaleSuspensionResponse>> => {
		const response = await api.post<ApiResponse<SaleSuspensionResponse>>(
			"/suspension",
			{ branch_id: branchId, payload, label },
		);

		return response.data;
	},
	resume: async (
		id: number,
	): Promise<ApiResponse<SaleSuspensionResponse>> => {
		const response = await api.post<ApiResponse<SaleSuspensionResponse>>(
			`/suspension/${id}/resume`,
		);

		return response.data;
	},
	discard: async (id: number): Promise<ApiResponse<SaleSuspensionResponse>> => {
		const response = await api.delete<ApiResponse<SaleSuspensionResponse>>(
			`/suspension/${id}`,
		);

		return response.data;
	},
};
