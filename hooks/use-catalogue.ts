import { catalogueService } from "@/services/catalogue-service";
import {
	CreateCategoryRequest,
	CreateUnitRequest,
	DatatableParams,
	UpdateCategoryRequest,
	UpdateUnitRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useUnits(params: DatatableParams = {}) {
	return useQuery({
		queryKey: ["units", params],
		queryFn: () => catalogueService.units(params),
	});
}

/**
 * Cached list for pickers — every product form reads it.
 *
 * Reads `/units/dropdown`, which carries no permission, rather than `/units`,
 * which is gated on `units.view`. Both put the rows at `data`, so call sites
 * are unaffected.
 */
export function useUnitOptions() {
	return useQuery({
		queryKey: ["units", "options"],
		queryFn: () => catalogueService.unitOptions(),
		staleTime: 1000 * 60 * 30,
	});
}

export function useCategories(params: DatatableParams = {}) {
	return useQuery({
		queryKey: ["categories", params],
		queryFn: () => catalogueService.categories(params),
	});
}

/** Cached list for pickers, and for resolving a parent's name on a row. */
export function useCategoryOptions(storeId?: number) {
	return useQuery({
		queryKey: ["categories", "options", storeId],
		queryFn: () =>
			catalogueService.categories({ page: 1, perPage: 100, sort: "name", storeId }),
		staleTime: 1000 * 60 * 5,
	});
}

export function useCreateCategory() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateCategoryRequest) =>
			catalogueService.createCategory(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			toast.success("Category created successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to create category"));
		},
	});
}

export function useCreateUnit() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateUnitRequest) => catalogueService.createUnit(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["units"] });
			toast.success("Unit created successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to create unit"));
		},
	});
}

export function useUpdateUnit() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateUnitRequest) =>
			catalogueService.updateUnit(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["units"] });
			toast.success("Unit updated successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update unit"));
		},
	});
}

export function useDeleteUnit() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => catalogueService.deleteUnit(id),
		onSuccess: () => {
			// Products invalidate too: a retired unit disappears from the picker
			// while staying readable on products already using it.
			queryClient.invalidateQueries({ queryKey: ["units"] });
			queryClient.invalidateQueries({ queryKey: ["products"] });
			toast.success("Unit retired");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to retire unit"));
		},
	});
}

export function useUpdateCategory() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateCategoryRequest) =>
			catalogueService.updateCategory(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			toast.success("Category updated successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update category"));
		},
	});
}

export function useDeleteCategory() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => catalogueService.deleteCategory(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: ["products"] });
			toast.success("Category retired");
		},
		onError: (error: unknown) => {
			// The API refuses while sub-categories remain; surface its message
			// rather than a generic failure, because it names the count.
			toast.error(apiErrorMessage(error, "Failed to retire category"));
		},
	});
}
