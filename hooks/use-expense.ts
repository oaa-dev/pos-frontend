import { expenseService } from "@/services/expense-service";
import { CreateStoreExpenseRequest, DatatableParams } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useExpenses(params: DatatableParams) {
	return useQuery({
		queryKey: ["expenses", params],
		queryFn: () => expenseService.list(params),
	});
}

export function useExpenseCategories(storeId?: number) {
	return useQuery({
		queryKey: ["expense-categories", storeId],
		queryFn: () => expenseService.categories(storeId),
		staleTime: 1000 * 60 * 30,
	});
}

export function useExpenseSummary(
	branchId?: number,
	from?: string,
	to?: string,
	storeId?: number,
) {
	return useQuery({
		queryKey: ["expenses", "summary", branchId, from, to, storeId],
		queryFn: () => expenseService.summary(branchId!, from, to, storeId),
		enabled: !!branchId,
	});
}

export function useCreateExpense() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateStoreExpenseRequest) => expenseService.create(data),
		onSuccess: (response) => {
			queryClient.invalidateQueries({ queryKey: ["expenses"] });

			// A drawer-paid expense changes the shift's expected cash.
			if (response.data.affects_drawer) {
				queryClient.invalidateQueries({ queryKey: ["shift"] });
			}

			toast.success("Expense recorded");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to record expense"));
		},
	});
}

export function useApproveExpense() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, storeId }: { id: number; storeId?: number }) =>
			expenseService.approve(id, storeId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["expenses"] });
			toast.success("Expense approved");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to approve expense"));
		},
	});
}
