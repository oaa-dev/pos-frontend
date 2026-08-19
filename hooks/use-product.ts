import { productService } from "@/services/product-service";
import {
	CreateProductRequest,
	DatatableParams,
	UpdateProductRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";

export function useProducts(params: DatatableParams) {
	return useQuery({
		queryKey: ["products", params],
		queryFn: () => productService.list(params),
	});
}

export function useProduct(id: number) {
	return useQuery({
		queryKey: ["product", id],
		queryFn: () => productService.show(id),
		enabled: !!id,
	});
}

export function useProductOptions(search?: string, storeId?: number) {
	return useQuery({
		queryKey: ["products", "options", search, storeId],
		queryFn: () =>
			productService.list({
				page: 1,
				perPage: 25,
				sort: "name",
				storeId,
				filters: search ? { q: search } : {},
			}),
		staleTime: 1000 * 60,
	});
}

export function useFavoriteProducts() {
	return useQuery({
		queryKey: ["products", "favorites"],
		queryFn: () => productService.favorites(),
		staleTime: 1000 * 60 * 5,
	});
}

export function useCreateProduct() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateProductRequest) => productService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["products"] });
			toast.success("Product created successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to create product"));
		},
	});
}

export function useUploadProductImage() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, image }: { id: number; image: File }) =>
			productService.uploadImage(id, image),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["products"] });
			queryClient.invalidateQueries({ queryKey: ["product", variables.id] });
			toast.success("Product image updated");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to upload product image"));
		},
	});
}

export function useDeleteProductImage() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => productService.deleteImage(id),
		onSuccess: (_, id) => {
			queryClient.invalidateQueries({ queryKey: ["products"] });
			queryClient.invalidateQueries({ queryKey: ["product", id] });
			toast.success("Product image removed");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to remove product image"));
		},
	});
}

export function useUpdateProduct() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateProductRequest) =>
			productService.update(id, data),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["products"] });
			queryClient.invalidateQueries({ queryKey: ["product", variables.id] });
			toast.success("Product updated successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update product"));
		},
	});
}
