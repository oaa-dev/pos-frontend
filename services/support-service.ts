import api from "@/lib/axios";
import { toFilterParams } from "@/lib/query-params";
import {
	ApiResponse,
	CreateSupportTicketRequest,
	DatatableParams,
	PaginatedApiResponse,
	SupportTicketReplyResponse,
	SupportTicketResponse,
} from "@/types";

/**
 * Built with `toFilterParams`, like twelve of the fifteen services here. The
 * three that hand-roll their params produced the bug in 150e27b, where a
 * computed `storeId` was dropped before the request left.
 *
 * There is no delete: the API has no such route. A ticket is closed by status.
 */
export const supportService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<SupportTicketResponse>> => {
		const response = await api.get<PaginatedApiResponse<SupportTicketResponse>>(
			"/support-tickets",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	show: async (id: number): Promise<ApiResponse<SupportTicketResponse>> => {
		const response = await api.get<ApiResponse<SupportTicketResponse>>(
			`/support-ticket/${id}`,
		);

		return response.data;
	},
	create: async (
		data: CreateSupportTicketRequest,
	): Promise<ApiResponse<SupportTicketResponse>> => {
		const response = await api.post<ApiResponse<SupportTicketResponse>>(
			"/support-ticket",
			data,
		);

		return response.data;
	},
	updateStatus: async (
		id: number,
		data: { status?: string; priority?: string },
	): Promise<ApiResponse<SupportTicketResponse>> => {
		const response = await api.patch<ApiResponse<SupportTicketResponse>>(
			`/support-ticket/${id}`,
			data,
		);

		return response.data;
	},
	reply: async (
		id: number,
		body: string,
	): Promise<ApiResponse<SupportTicketReplyResponse>> => {
		const response = await api.post<ApiResponse<SupportTicketReplyResponse>>(
			`/support-ticket/${id}/reply`,
			{ body },
		);

		return response.data;
	},
};
