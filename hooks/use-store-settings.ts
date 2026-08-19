import { storeService } from "@/services/store-service";
import { UpdateStoreRequest } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Named use-store-settings, not use-store: `stores/` already means zustand in
 * this codebase, and a `useStore` here would read as store *state* rather than
 * the tenant record.
 */
export function useStoreSettings() {
	return useQuery({
		queryKey: ["store"],
		queryFn: () => storeService.get(),
	});
}

export function useUploadStoreLogo() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (logo: File) => storeService.uploadLogo(logo),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["store"] });
			queryClient.invalidateQueries({ queryKey: ["user", "me"] });
			toast.success("Store logo updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to upload store logo"));
		},
	});
}

export function useDeleteStoreLogo() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => storeService.deleteLogo(),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["store"] });
			queryClient.invalidateQueries({ queryKey: ["user", "me"] });
			toast.success("Store logo removed");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to remove store logo"));
		},
	});
}

export function useUpdateStoreSettings() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: UpdateStoreRequest) => storeService.update(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["store"] });

			// The shell reads the store name off the authenticated user, so a
			// rename has to repaint the sidebar too — without this the header
			// keeps the old name until the next reload.
			queryClient.invalidateQueries({ queryKey: ["user", "me"] });

			toast.success("Store settings updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update store settings"));
		},
	});
}
