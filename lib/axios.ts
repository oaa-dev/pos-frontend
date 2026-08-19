import { useAuthStore } from "@/stores/authStore";
import axios, { InternalAxiosRequestConfig } from "axios";

const api = axios.create({
	baseURL: process.env.NEXT_PUBLIC_API_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

//request interceptor to add the token to the request headers
api.interceptors.request.use(
	(config: InternalAxiosRequestConfig) => {
		const token = useAuthStore.getState().token;

		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	},
);

api.interceptors.response.use(
	(response) => {
		return response;
	},
	(error) => {
		if (error.response && error.response.status === 401) {
			// Handle unauthorized error, e.g., redirect to login page
			useAuthStore.getState().logout();
			window.location.href = "/login"; // Adjust the path as needed
		}
		return Promise.reject(error);
	},
);

export default api;
