import api from "@/lib/axios";
import {
	ApiResponse,
	LoginRequest,
	LoginResponse,
	RegisterRequest,
	RegisterResponse,
	UserResponse,
} from "@/types";

export const authService = {
	login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
		const response = await api.post<ApiResponse<LoginResponse>>(
			"/auth/login",
			data,
		);

		return response.data;
	},
	register: async (
		data: RegisterRequest,
	): Promise<ApiResponse<RegisterResponse>> => {
		const response = await api.post<ApiResponse<RegisterResponse>>(
			"/auth/register",
			data,
		);

		return response.data;
	},
	me: async (): Promise<ApiResponse<UserResponse>> => {
		const response = await api.get<ApiResponse<UserResponse>>("/auth/me");
		return response.data;
	},
	logout: async (): Promise<ApiResponse<void>> => {
		const response = await api.post<ApiResponse<void>>("/auth/logout");
		return response.data;
	},
};
