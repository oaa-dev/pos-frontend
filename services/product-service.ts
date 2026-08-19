import api from "@/lib/axios";
import {
	ApiResponse,
	CreateProductRequest,
	DatatableParams,
	PaginatedApiResponse,
	ProductResponse,
	UpdateProductRequest,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

/**
 * A scan resolves to the product and the unit the code is printed on.
 *
 * There is no fallback: a barcode lives on a selling unit, so a found code
 * always names one. Declared here rather than types/api.ts while that file is
 * held by another session.
 */
export type ScannedUnitResponse = {
	product: ProductResponse;
	product_unit_id: number;
};

export const productService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<ProductResponse>> => {
		const response = await api.get<PaginatedApiResponse<ProductResponse>>(
			"/products",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	show: async (id: number): Promise<ApiResponse<ProductResponse>> => {
		const response = await api.get<ApiResponse<ProductResponse>>(
			`/product/${id}`,
		);

		return response.data;
	},
	create: async (
		data: CreateProductRequest,
	): Promise<ApiResponse<ProductResponse>> => {
		const response = await api.post<ApiResponse<ProductResponse>>(
			"/product",
			data,
		);

		return response.data;
	},
	update: async (
		id: number,
		data: UpdateProductRequest,
	): Promise<ApiResponse<ProductResponse>> => {
		const response = await api.patch<ApiResponse<ProductResponse>>(
			`/product/${id}`,
			data,
		);

		return response.data;
	},
	uploadImage: async (
		id: number,
		image: File,
	): Promise<ApiResponse<ProductResponse>> => {
		const body = new FormData();
		body.append("image", image);

		const response = await api.post<ApiResponse<ProductResponse>>(
			`/product/${id}/image`,
			body,
			{ headers: { "Content-Type": "multipart/form-data" } },
		);

		return response.data;
	},
	deleteImage: async (id: number): Promise<ApiResponse<ProductResponse>> => {
		const response = await api.delete<ApiResponse<ProductResponse>>(
			`/product/${id}/image`,
		);

		return response.data;
	},
	/**
	 * Scanner lookup. 404 means unknown barcode, not "nothing to sell".
	 *
	 * Returns the resolved selling unit alongside the product, so a box
	 * barcode adds a box rather than the default sale unit.
	 */
	findByBarcode: async (
		barcode: string,
	): Promise<ApiResponse<ScannedUnitResponse>> => {
		const response = await api.get<ApiResponse<ScannedUnitResponse>>(
			`/products/barcode/${encodeURIComponent(barcode)}`,
		);

		return response.data;
	},
	favorites: async (): Promise<ApiResponse<ProductResponse[]>> => {
		const response =
			await api.get<ApiResponse<ProductResponse[]>>("/products/favorites");

		return response.data;
	},
};
