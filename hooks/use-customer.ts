import { customerService } from "@/services/customer-service";
import {
	CreateCustomerRequest,
	DatatableParams,
	UpdateCustomerRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useCustomers(params: DatatableParams) {
	return useQuery({
		queryKey: ["customers", params],
		queryFn: () => customerService.list(params),
	});
}

/** Search by palayaw — how the tindera actually looks someone up. */
export function useCustomerSearch(search?: string) {
	return useQuery({
		queryKey: ["customers", "search", search],
		queryFn: () =>
			customerService.list({
				page: 1,
				perPage: 20,
				sort: "name",
				filters: search ? { q: search } : {},
			}),
		staleTime: 1000 * 30,
	});
}

export function useCreateCustomer() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateCustomerRequest) => customerService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["customers"] });
			toast.success("Customer added");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to add customer"));
		},
	});
}

export function useUpdateCustomer() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateCustomerRequest) =>
			customerService.update(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["customers"] });
			toast.success("Customer updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update customer"));
		},
	});
}
