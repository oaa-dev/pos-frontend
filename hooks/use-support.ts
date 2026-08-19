import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiErrorMessage } from "@/lib/api-error";
import { supportService } from "@/services/support-service";
import { CreateSupportTicketRequest, DatatableParams } from "@/types";

export function useSupportTickets(params: DatatableParams) {
	return useQuery({
		queryKey: ["support-tickets", params],
		queryFn: () => supportService.list(params),
	});
}

export function useSupportTicket(id: number | undefined) {
	return useQuery({
		queryKey: ["support-ticket", id],
		queryFn: () => supportService.show(id!),
		enabled: id !== undefined,
	});
}

/** Both the list and the open thread go stale on every write below. */
function invalidate(queryClient: ReturnType<typeof useQueryClient>) {
	queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
	queryClient.invalidateQueries({ queryKey: ["support-ticket"] });
}

export function useCreateSupportTicket() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateSupportTicketRequest) => supportService.create(data),
		onSuccess: () => {
			invalidate(queryClient);
			toast.success("Ticket sent — support can see it now");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to send the ticket"));
		},
	});
}

export function useReplyToSupportTicket() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, body }: { id: number; body: string }) =>
			supportService.reply(id, body),
		onSuccess: () => {
			invalidate(queryClient);
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to send the reply"));
		},
	});
}

export function useUpdateSupportTicket() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number; status?: string; priority?: string }) =>
			supportService.updateStatus(id, data),
		onSuccess: () => {
			invalidate(queryClient);
			toast.success("Ticket updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update the ticket"));
		},
	});
}
