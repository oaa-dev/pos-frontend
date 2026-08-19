import { supplierService } from "@/services/supplier-service";
import {
	CreateSupplierRequest,
	DatatableParams,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useSuppliers(params: DatatableParams) {
	return useQuery({
		queryKey: ["suppliers", params],
		queryFn: () => supplierService.list(params),
	});
}

export function useSupplierOptions(storeId?: number) {
	return useQuery({
		queryKey: ["suppliers", "options", storeId],
		queryFn: () =>
			supplierService.list({
				page: 1,
				perPage: 100,
				sort: "name",
				storeId,
			}),
		staleTime: 1000 * 60 * 5,
	});
}

export function useCreateSupplier() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateSupplierRequest) =>
			supplierService.createSupplier(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["suppliers"] });
			toast.success("Supplier created");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to create supplier"));
		},
	});
}

export function useUpdateSupplier() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			...data
		}: { id: number } & Partial<CreateSupplierRequest>) =>
			supplierService.updateSupplier(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["suppliers"] });
			toast.success("Supplier updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update supplier"));
		},
	});
}
