import {
	inventoryService,
	ReorderPointInput,
} from "@/services/inventory-service";
import {
	DatatableParams,
	ReceiveStockRequest,
	StockAdjustmentRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useStocks(params: DatatableParams) {
	return useQuery({
		queryKey: ["inventory", "stocks", params],
		queryFn: () => inventoryService.stocks(params),
	});
}

export function useStockMovements(params: DatatableParams) {
	return useQuery({
		queryKey: ["inventory", "movements", params],
		queryFn: () => inventoryService.movements(params),
	});
}

export function useProductBatches(params: DatatableParams) {
	return useQuery({
		queryKey: ["inventory", "batches", params],
		queryFn: () => inventoryService.batches(params),
	});
}

export function useLowStock(branchId?: number) {
	return useQuery({
		queryKey: ["inventory", "low-stock", branchId],
		queryFn: () => inventoryService.lowStock(branchId!),
		enabled: !!branchId,
	});
}

export function useExpiringBatches(branchId?: number, days = 30) {
	return useQuery({
		queryKey: ["inventory", "expiring", branchId, days],
		queryFn: () => inventoryService.expiring(branchId!, days),
		enabled: !!branchId,
	});
}

/**
 * Receiving and adjusting both move the ledger, so every inventory view is
 * invalidated — stock levels, movements, batches, and both alert lists.
 */
function invalidateInventory(queryClient: ReturnType<typeof useQueryClient>) {
	queryClient.invalidateQueries({ queryKey: ["inventory"] });
}

export function useReceiveStock() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ReceiveStockRequest) => inventoryService.receive(data),
		onSuccess: () => {
			invalidateInventory(queryClient);
			toast.success("Stock added successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to add stock"));
		},
	});
}

export function useAdjustStock() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: StockAdjustmentRequest) => inventoryService.adjust(data),
		onSuccess: () => {
			invalidateInventory(queryClient);
			toast.success("Stock adjusted successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to adjust stock"));
		},
	});
}

/**
 * The reorder decision for one branch over a date range.
 *
 * Disabled without a branch: the report is per branch by nature — velocity in
 * a mall branch says nothing about a barangay one — and there is no
 * all-branches view.
 */
export function useReorderReport(
	branchId: number | undefined,
	params: { from: string; to: string; cover_target_days?: number },
) {
	return useQuery({
		queryKey: ["reorder", branchId, params],
		queryFn: () => inventoryService.reorder(branchId!, params),
		enabled: !!branchId,
	});
}

export function useSaveReorderPoints(branchId: number | undefined) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (points: ReorderPointInput[]) =>
			inventoryService.saveReorderPoints(branchId!, points),
		onSuccess: (response) => {
			queryClient.invalidateQueries({ queryKey: ["reorder"] });
			// Stocks too: a saved reorder point changes whether a row counts as
			// low, which is the whole reason for saving it.
			invalidateInventory(queryClient);
			toast.success(response.message ?? "Reorder points saved");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to save reorder points"));
		},
	});
}
