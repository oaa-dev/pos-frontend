import { posService } from "@/services/pos-service";
import {
	CashMovementType,
	CreateSaleRequest,
	DatatableParams,
	SaleSuspensionResponse,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useSales(params: DatatableParams) {
	return useQuery({
		queryKey: ["sales", params],
		queryFn: () => posService.listSales(params),
	});
}

export function useSale(id: number) {
	return useQuery({
		queryKey: ["sale", id],
		queryFn: () => posService.showSale(id),
		enabled: !!id,
	});
}

export function useCurrentShift(branchId?: number) {
	return useQuery({
		queryKey: ["shift", "current", branchId],
		queryFn: () => posService.currentShift(branchId!),
		enabled: !!branchId,
	});
}

export function useOpenShift() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			branchId,
			openingFloat,
		}: {
			branchId: number;
			openingFloat: number;
		}) => posService.openShift(branchId, openingFloat),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["shift"] });
			toast.success("Shift opened");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to open shift"));
		},
	});
}

export function useCloseShift() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			sessionId,
			countedCash,
			notes,
		}: {
			sessionId: number;
			countedCash: number;
			notes?: string;
		}) => posService.closeShift(sessionId, countedCash, notes),
		onSuccess: (response) => {
			queryClient.invalidateQueries({ queryKey: ["shift"] });

			const variance = Number(response.data.variance ?? 0);

			if (variance === 0) {
				toast.success("Shift closed — drawer balanced");
			} else if (variance < 0) {
				toast.warning(`Shift closed — short by ₱${Math.abs(variance).toFixed(2)}`);
			} else {
				toast.warning(`Shift closed — over by ₱${variance.toFixed(2)}`);
			}
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to close shift"));
		},
	});
}

export function useRecordCashMovement() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			sessionId,
			type,
			amount,
			reason,
		}: {
			sessionId: number;
			type: CashMovementType;
			amount: number;
			reason?: string;
		}) => posService.recordCashMovement(sessionId, type, amount, reason),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["shift"] });
			toast.success("Cash movement recorded");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to record cash movement"));
		},
	});
}

export function useCreateSale() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateSaleRequest) => posService.createSale(data),
		onSuccess: () => {
			// Stock moved, so every inventory view is stale too.
			queryClient.invalidateQueries({ queryKey: ["sales"] });
			queryClient.invalidateQueries({ queryKey: ["shift"] });
			queryClient.invalidateQueries({ queryKey: ["inventory"] });
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to record sale"));
		},
	});
}

export function useVoidSale() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			reason,
			approvalPin,
		}: {
			id: number;
			reason: string;
			approvalPin: string;
		}) => posService.voidSale(id, reason, approvalPin),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["sales"] });
			queryClient.invalidateQueries({ queryKey: ["inventory"] });
			toast.success("Sale voided");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to void sale"));
		},
	});
}

export function useSuspensions(branchId?: number) {
	return useQuery({
		queryKey: ["suspensions", branchId],
		queryFn: () => posService.listSuspensions(branchId!),
		enabled: !!branchId,
		refetchInterval: 30_000,
	});
}

export function useSuspendCart() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			branchId,
			payload,
			label,
		}: {
			branchId: number;
			payload: SaleSuspensionResponse["payload"];
			label?: string;
		}) => posService.suspend(branchId, payload, label),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["suspensions"] });
			toast.success("Cart parked for 15 minutes");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to suspend cart"));
		},
	});
}

export function useResumeCart() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => posService.resume(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["suspensions"] });
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to resume cart"));
		},
	});
}

export function useDiscardCart() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => posService.discard(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["suspensions"] });
			toast.success("Cart discarded");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to discard cart"));
		},
	});
}
