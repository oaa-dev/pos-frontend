"use client";

import { SignupForm } from "@/components/signup-form";
import { useRegister } from "@/hooks/use-auth";
import { landingPath } from "@/lib/navigation";
import { SignupFormData, signupSchema } from "@/schemas";
import { useAuthStore } from "@/stores/authStore";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { ApiError } from "@/types";

/**
 * Opening a store, not creating a user.
 *
 * This page sits in the `(authentication)` route group, so `UnprotectedRoutes`
 * in that layout already waits for zustand to rehydrate and bounces anyone
 * already logged in. Neither is re-implemented here.
 */
export default function Page() {
	const register = useRegister();
	const router = useRouter();

	const form = useForm<SignupFormData>({
		resolver: zodResolver(signupSchema),
		defaultValues: {
			store_name: "",
			firstname: "",
			lastname: "",
			email: "",
			password: "",
			password_confirmation: "",
		},
	});

	const onSubmit = (data: SignupFormData) => {
		register.mutate(data, {
			onSuccess: () => {
				// A new owner holds reports.view, so this resolves to /dashboard.
				// Going through landingPath rather than hardcoding it keeps the
				// destination correct if the owner role's permissions change.
				router.push(landingPath(useAuthStore.getState().hasPermission));
			},
			onError: (error) => {
				const axiosError = error as AxiosError<ApiError>;

				// 422s carry a per-field map — an already-registered email is by
				// far the likeliest failure, and it must land on the field rather
				// than as a banner the user cannot act on.
				if (axiosError.response?.data?.errors) {
					Object.entries(axiosError.response.data.errors).forEach(
						([key, value]) => {
							form.setError(key as keyof SignupFormData, {
								message: Array.isArray(value) ? value[0] : value,
							});
						},
					);
				} else {
					form.setError("root", {
						message:
							axiosError.response?.data?.message ||
							"Could not open your store. Please try again.",
					});
				}
			},
		});
	};

	return (
		<div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
			<div className="w-full max-w-sm">
				<SignupForm form={form} onSubmit={onSubmit} />
			</div>
		</div>
	);
}
