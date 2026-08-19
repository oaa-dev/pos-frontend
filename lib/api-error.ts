import { AxiosError } from "axios";
import { ApiError } from "@/types";

/**
 * Pulls the message out of the `{success, message}` envelope.
 *
 * Every backend error — validation, 403, domain exceptions like insufficient
 * stock — lands in that shape, so the message is almost always worth showing
 * verbatim rather than replacing with a generic one.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
	const axiosError = error as AxiosError<ApiError>;

	return axiosError?.response?.data?.message || fallback;
}
