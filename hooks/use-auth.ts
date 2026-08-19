import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/authStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoginRequest, RegisterRequest } from "@/types";

export function useLogin() {
	const { setAuth } = useAuthStore();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: LoginRequest) => authService.login(data),
		onSuccess: (response) => {
			setAuth(response.data.user, response.data.token);

			queryClient.invalidateQueries({ queryKey: ["user"] });
		},
	});
}

export function useRegister() {
	const { setAuth } = useAuthStore();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: RegisterRequest) => authService.register(data),
		onSuccess: (response) => {
			setAuth(response.data.user, response.data.token);

			queryClient.invalidateQueries({ queryKey: ["user"] });
		},
	});
}

export function useLogout() {
	const { logout } = useAuthStore();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => authService.logout(),
		onSuccess: () => {
			logout();
			queryClient.invalidateQueries({ queryKey: ["user"] });
		},
	});
}

export function useUser() {
	const { isAuthenticated, setAuth } = useAuthStore();

	return useQuery({
		queryKey: ["user", "me"],
		queryFn: async () => {
			const response = await authService.me();
			setAuth(response.data, useAuthStore.getState().token);

			return response.data;
		},
		enabled: isAuthenticated,
		staleTime: 1000 * 60 * 5, // 5 minutes
		refetchOnMount: "always",
		retry: false,
	});
}
