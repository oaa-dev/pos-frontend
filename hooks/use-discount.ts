import { apiErrorMessage } from "@/lib/api-error";
import { discountService } from "@/services/discount-service";
import {
	CreateDiscountTypeRequest,
	DatatableParams,
	UpdateDiscountTypeRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useDiscountTypes(params: DatatableParams) {
	return useQuery({
		queryKey: ["discount-types", params],
		queryFn: () => discountService.list(params),
	});
}

export function useCreateDiscountType() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateDiscountTypeRequest) =>
			discountService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["discount-types"] });

			toast.success("Discount created successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to create discount"));
		},
	});
}

export function useUpdateDiscountType() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			...data
		}: {
			id: number;
		} & UpdateDiscountTypeRequest) => discountService.update(id, data),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["discount-types"] });
			queryClient.invalidateQueries({
				queryKey: ["discount-type", variables.id],
			});

			toast.success("Discount updated successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update discount"));
		},
	});
}

export function useDeleteDiscountType() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => discountService.remove(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["discount-types"] });

			toast.success("Discount retired");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to retire discount"));
		},
	});
}
