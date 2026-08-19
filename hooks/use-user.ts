import { apiErrorMessage } from "@/lib/api-error";
import { userService } from "@/services/user-service";
import {
	AccountStatus,
	CreateUserRequest,
	DatatableParams,
	ResetUserPasswordRequest,
	UpdateUserProfileRequest,
	UpdateUserRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useUsers(params: DatatableParams) {
	return useQuery({
		queryKey: ["users", params],
		queryFn: () => userService.list(params),
	});
}

export function useCreateUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateUserRequest) => userService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["users"] });

			toast.success("User created successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to create user"));
		},
	});
}

export function useUpdateUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateUserRequest) =>
			userService.update(id, data),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["users"] });
			queryClient.invalidateQueries({ queryKey: ["user", variables.id] });

			toast.success("Basic details saved");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update user"));
		},
	});
}

export function useUser(id: number) {
	return useQuery({
		queryKey: ["user", id],
		queryFn: async () => (await userService.show(id)).data,
		enabled: Number.isInteger(id) && id > 0,
	});
}

export function useUpdateUserProfile() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateUserProfileRequest) =>
			userService.updateProfile(id, data),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["users"] });
			queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
			toast.success("Address saved");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update profile"));
		},
	});
}

export function useResetUserPassword() {
	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & ResetUserPasswordRequest) =>
			userService.resetPassword(id, data),
		onSuccess: () => toast.success("Password changed"),
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to change password"));
		},
	});
}

export function useUploadUserPhoto() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, photo }: { id: number; photo: File }) =>
			userService.uploadPhoto(id, photo),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["users"] });
			queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
			toast.success("Profile photo updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to upload profile photo"));
		},
	});
}

export function useDeleteUserPhoto() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => userService.deletePhoto(id),
		onSuccess: (_, id) => {
			queryClient.invalidateQueries({ queryKey: ["users"] });
			queryClient.invalidateQueries({ queryKey: ["user", id] });
			toast.success("Profile photo removed");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to remove profile photo"));
		},
	});
}

export function useUpdateUserStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, status }: { id: number; status: AccountStatus }) =>
			userService.updateStatus(id, status),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["users"] });

			toast.success("User status updated successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update user status"));
		},
	});
}
