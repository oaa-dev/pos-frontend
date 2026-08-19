import { storeManagementService } from "@/services/store-management-service";
import {
	AddStoreOwnerRequest,
	CreateStoreRequest,
	DatatableParams,
	UpdateManagedStoreRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * The operator's store list. Distinct from `use-store-settings.ts`, which is a
 * store's own owner editing her own record.
 */
export function useManagedStores(params: DatatableParams, enabled = true) {
	return useQuery({
		queryKey: ["stores", params],
		queryFn: () => storeManagementService.list(params),
		enabled,
	});
}

export function useManagedStore(id: number) {
	return useQuery({
		queryKey: ["store-managed", id],
		queryFn: () => storeManagementService.show(id),
		enabled: !!id,
	});
}

export function useCreateStore() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateStoreRequest) =>
			storeManagementService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["stores"] });
			toast.success("Store and login account created");
		},
	});
}

export function useUpdateManagedStore() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			...data
		}: { id: number } & UpdateManagedStoreRequest) =>
			storeManagementService.update(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["stores"] });
			toast.success("Store updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update store"));
		},
	});
}

export function useCloseStore() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => storeManagementService.close(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["stores"] });
			toast.success("Store closed");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to close store"));
		},
	});
}

export function useAddStoreOwner() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & AddStoreOwnerRequest) =>
			storeManagementService.addOwner(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["stores"] });
			toast.success("Owner added");
		},
		// No toast here: the dialog maps 422s onto its own fields, and a
		// duplicate email is the likeliest failure — a toast would say it
		// twice, and say it further from the field that needs fixing.
	});
}

export function useUploadManagedStoreLogo() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, logo }: { id: number; logo: File }) =>
			storeManagementService.uploadLogo(id, logo),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["stores"] });
			toast.success("Store logo updated successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update store logo"));
		},
	});
}

export function useDeleteManagedStoreLogo() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => storeManagementService.deleteLogo(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["stores"] });
			toast.success("Store logo removed successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to remove store logo"));
		},
	});
}
