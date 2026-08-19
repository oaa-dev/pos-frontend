import { roleService } from "@/services/role-service";
import {
	ApiError,
	CreateRoleRequest,
	DatatableParams,
	UpdateRoleRequest,
} from "@/types";
import { AxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useRoles(params: DatatableParams) {
	return useQuery({
		queryKey: ["roles", params],
		queryFn: () => roleService.list(params),
	});
}

export function useRole(id: number) {
	return useQuery({
		queryKey: ["role", id],
		queryFn: () => roleService.show(id),
	});
}

/**
 * The role list, unpaginated enough for a picker. The API paginates, so a
 * generous per_page keeps every role in one page for select inputs.
 */
/**
 * Reads `/roles/dropdown`, which carries no permission, rather than `/roles`,
 * which is gated on `roles.view`. Both put the rows at `data`, so call sites
 * are unaffected.
 */
export function useRoleOptions() {
	return useQuery({
		queryKey: ["roles", "options"],
		queryFn: () => roleService.options(),
		staleTime: 1000 * 60 * 5,
	});
}

export function usePermissions() {
	return useQuery({
		queryKey: ["permissions"],
		queryFn: () => roleService.permissions(),
		staleTime: 1000 * 60 * 5,
	});
}

export function useCreateRole() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateRoleRequest) => roleService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["roles"] });

			toast.success("Role created successfully");
		},
		onError: (error: AxiosError<ApiError>) => {
			toast.error(error.response?.data?.message || "Failed to create role");
		},
	});
}

export function useUpdateRole() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateRoleRequest) =>
			roleService.update(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["roles"] });
			// The edited role may be the current user's role. Refresh the auth
			// snapshot so newly granted/revoked navigation changes immediately.
			queryClient.invalidateQueries({ queryKey: ["user", "me"] });

			toast.success("Role updated successfully");
		},
		onError: (error: AxiosError<ApiError>) => {
			toast.error(error.response?.data?.message || "Failed to update role");
		},
	});
}
