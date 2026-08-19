"use client";

import { LoginForm } from "@/components/login-form";
import { useLogin } from "@/hooks/use-auth";
import { LoginFormData, loginSchema } from "@/schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { ApiError } from "@/types";

export default function Page() {
	const login = useLogin();
	const router = useRouter();

	const form = useForm<LoginFormData>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});

	const onSubmit = (data: LoginFormData) => {
		login.mutate(data, {
			onSuccess: () => {
				router.push("/dashboard"); // Redirect to dashboard on successful login
			},
			onError: (error) => {
				const axiosError = error as AxiosError<ApiError>;
				if (axiosError.response?.data?.errors) {
					Object.entries(axiosError.response.data.errors).forEach(
						([key, value]) => {
							form.setError(key as keyof LoginFormData, {
								message: Array.isArray(value) ? value[0] : value,
							});
						},
					);
				} else {
					form.setError("root", {
						message:
							axiosError.response?.data?.message ||
							"Login failed. Please try again.",
					});
				}
			},
		});
	};

	return (
		<div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
			<div className="w-full max-w-sm">
				<LoginForm form={form} onSubmit={onSubmit} />
			</div>
		</div>
	);
}
