import api from "@/lib/axios";
import { toFilterParams } from "@/lib/query-params";
import {
	ApiResponse,
	CreateStockTransferRequest,
	DatatableParams,
	PaginatedApiResponse,
	StockTransferResponse,
} from "@/types";

/**
 * Moving stock between two branches of the same store.
 *
 * Two calls, not four: `create` issues from the origin and receives at the
 * destination server-side, so the `send` and `receive` endpoints that used to
 * sit here are gone along with the routes behind them.
 */
export const stockTransferService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<StockTransferResponse>> => {
		const response = await api.get<PaginatedApiResponse<StockTransferResponse>>(
			"/stock-transfers",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	/** Moves the stock, both legs, in one request. Irreversible. */
	create: async (
		data: CreateStockTransferRequest,
	): Promise<ApiResponse<StockTransferResponse>> => {
		const response = await api.post<ApiResponse<StockTransferResponse>>(
			"/stock-transfer",
			data,
		);

		return response.data;
	},
};
