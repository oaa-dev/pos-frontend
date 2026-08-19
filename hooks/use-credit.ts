import { creditService } from "@/services/credit-service";
import { DatatableParams } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useCreditTransactions(params: DatatableParams) {
	return useQuery({
		queryKey: ["credit", "transactions", params],
		queryFn: () => creditService.transactions(params),
	});
}

export function useStatement(customerId: number, storeId?: number) {
	return useQuery({
		queryKey: ["credit", "statement", customerId, storeId],
		queryFn: () => creditService.statement(customerId, storeId),
		enabled: !!customerId,
	});
}

/**
 * A collection moves the balance, the ledger, and — when it lands in an open
 * shift — the expected cash, so all three are invalidated.
 */
function invalidateCredit(queryClient: ReturnType<typeof useQueryClient>) {
	queryClient.invalidateQueries({ queryKey: ["credit"] });
	queryClient.invalidateQueries({ queryKey: ["customers"] });
	queryClient.invalidateQueries({ queryKey: ["shift"] });
}

export function useCollectPayment() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			customerId,
			amount,
			branchId,
			note,
			storeId,
		}: {
			customerId: number;
			amount: number;
			branchId?: number;
			note?: string;
			storeId?: number;
		}) => creditService.collect(customerId, amount, branchId, note, storeId),
		onSuccess: () => {
			invalidateCredit(queryClient);
			toast.success("Bayad recorded");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to record payment"));
		},
	});
}

export function useWriteOffCredit() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			customerId,
			amount,
			note,
			approvalPin,
			storeId,
		}: {
			customerId: number;
			amount: number;
			note: string;
			approvalPin: string;
			storeId?: number;
		}) =>
			creditService.writeOff(customerId, amount, note, approvalPin, storeId),
		onSuccess: () => {
			invalidateCredit(queryClient);
			toast.success("Balance written off");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to write off balance"));
		},
	});
}
