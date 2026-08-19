import api from "@/lib/axios";
import { toFilterParams } from "@/lib/query-params";
import {
	ActivityLogResponse,
	DatatableParams,
	PaginatedApiResponse,
} from "@/types";

/**
 * Read-only. There is no create, update or delete here because there are no
 * such routes — the log is written by the system, never by a request.
 *
 * Built with `toFilterParams` rather than by hand: three services hand-rolled
 * their params and one of them silently dropped `storeId`, which is the bug
 * fixed in 150e27b.
 */
export const activityLogService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<ActivityLogResponse>> => {
		const response = await api.get<PaginatedApiResponse<ActivityLogResponse>>(
			"/activity-logs",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
};
