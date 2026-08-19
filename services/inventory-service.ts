import api from "@/lib/axios";
import {
	ApiResponse,
	BranchProductStockResponse,
	DatatableParams,
	PaginatedApiResponse,
	ProductBatchResponse,
	ReceiveStockRequest,
	StockAdjustmentRequest,
	StockMovementResponse,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

/**
 * The reorder decision, one row per stocked product.
 *
 * Declared here rather than in types/api.ts only because that file is being
 * edited concurrently; move across once it settles.
 */
export type ReorderRow = {
	product_id: number;
	product_name: string | null;
	base_unit: string | null;
	sold_base: string;
	returned_base: string;
	net_sold_base: string;
	avg_daily: string;
	quantity_on_hand: string;
	/** Null when the product sells nothing — no meaningful cover. */
	days_cover: string | null;
	/** The owner's own threshold, in quantity. Zero means no warning. */
	reorder_point: string;
	/** The level Buy fills you back up to. */
	target_stock: string;
	suggested_base: string;
	/** Whole units of `purchase_unit`, rounded up. */
	suggested_quantity: number;
	purchase_unit: {
		id: number;
		name: string | null;
		abbreviation: string | null;
		conversion_factor: string;
	} | null;
};

export type ReorderReport = {
	from: string;
	to: string;
	days: number;
	cover_target_days: number;
	/** Period too short to infer a rate from — under a week. */
	low_confidence: boolean;
	rows: ReorderRow[];
};

export type ReorderPointInput = {
	product_id: number;
	reorder_point: number;
	reorder_quantity?: number | null;
};

export const inventoryService = {
	reorder: async (
		branchId: number,
		params: { from: string; to: string; cover_target_days?: number },
	): Promise<ApiResponse<ReorderReport>> => {
		const response = await api.get<ApiResponse<ReorderReport>>(
			`/inventory/branch/${branchId}/reorder`,
			{ params },
		);

		return response.data;
	},
	saveReorderPoints: async (
		branchId: number,
		points: ReorderPointInput[],
	): Promise<ApiResponse<{ updated: number }>> => {
		const response = await api.patch<ApiResponse<{ updated: number }>>(
			`/inventory/branch/${branchId}/reorder-points`,
			{ points },
		);

		return response.data;
	},
	stocks: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<BranchProductStockResponse>> => {
		const response = await api.get<
			PaginatedApiResponse<BranchProductStockResponse>
		>("/inventory/stocks", { params: toFilterParams(params) });

		return response.data;
	},
	movements: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<StockMovementResponse>> => {
		const response = await api.get<PaginatedApiResponse<StockMovementResponse>>(
			"/inventory/movements",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	batches: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<ProductBatchResponse>> => {
		const response = await api.get<PaginatedApiResponse<ProductBatchResponse>>(
			"/inventory/batches",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	lowStock: async (
		branchId: number,
	): Promise<ApiResponse<BranchProductStockResponse[]>> => {
		const response = await api.get<ApiResponse<BranchProductStockResponse[]>>(
			`/inventory/branch/${branchId}/low-stock`,
		);

		return response.data;
	},
	expiring: async (
		branchId: number,
		days = 30,
	): Promise<ApiResponse<ProductBatchResponse[]>> => {
		const response = await api.get<ApiResponse<ProductBatchResponse[]>>(
			`/inventory/branch/${branchId}/expiring`,
			{ params: { days } },
		);

		return response.data;
	},
	receive: async (
		data: ReceiveStockRequest,
	): Promise<ApiResponse<StockMovementResponse>> => {
		const response = await api.post<ApiResponse<StockMovementResponse>>(
			"/inventory/receive",
			data,
		);

		return response.data;
	},
	adjust: async (data: StockAdjustmentRequest): Promise<ApiResponse<unknown>> => {
		const response = await api.post<ApiResponse<unknown>>(
			"/inventory/adjust",
			data,
		);

		return response.data;
	},
};
