import { apiErrorMessage } from "@/lib/api-error";
import { phaseSixService, ReportFilters } from "@/services/phase-six-service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function usePhaseSixReturns() {
	return useQuery({ queryKey: ["sale-returns"], queryFn: phaseSixService.returns });
}

export function usePosDailyReport(branchId: number | undefined, date: string) {
	return useQuery({
		queryKey: ["reports", "pos-daily", branchId, date],
		queryFn: () => phaseSixService.posDaily(branchId!, date),
		enabled: !!branchId && !!date,
	});
}

export function useDailySalesReport(branchId: number | undefined, filters: ReportFilters) {
	return useQuery({
		queryKey: ["reports", "daily-sales", branchId, filters],
		queryFn: () => phaseSixService.dailySales(branchId!, filters),
		enabled: !!branchId && !!filters.from && !!filters.to,
	});
}

export function useDailyProfitReport(branchId: number | undefined, filters: ReportFilters) {
	return useQuery({
		queryKey: ["reports", "daily-profit", branchId, filters.from, filters.to],
		queryFn: () => phaseSixService.dailyProfit(branchId!, filters),
		enabled: !!branchId && !!filters.from && !!filters.to,
	});
}

export function useProductSalesReport(branchId: number | undefined, filters: ReportFilters) {
	return useQuery({
		queryKey: ["reports", "product-sales", branchId, filters],
		queryFn: () => phaseSixService.productSales(branchId!, filters),
		enabled: !!branchId && !!filters.from && !!filters.to,
	});
}

export function useZRead() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ branchId, date }: { branchId: number; date: string }) =>
			phaseSixService.zRead(branchId, date),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["reports"] });
			toast.success("Z-reading completed");
		},
		onError: (error) => toast.error(apiErrorMessage(error, "Failed to create Z-reading")),
	});
}
