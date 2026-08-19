import api from "@/lib/axios";
import {
	ApiResponse,
	CategoryResponse,
	CreateCategoryRequest,
	CreateUnitRequest,
	DatatableParams,
	PaginatedApiResponse,
	UnitResponse,
	UpdateCategoryRequest,
	UpdateUnitRequest,
} from "@/types";
import { toFilterParams } from "@/lib/query-params";

export const catalogueService = {
	units: async (
		params: DatatableParams = {},
	): Promise<PaginatedApiResponse<UnitResponse>> => {
		const response = await api.get<PaginatedApiResponse<UnitResponse>>(
			"/units",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	/**
	 * The picker list, not the Units screen.
	 *
	 * A separate endpoint because `/units` is gated on `units.view`, which
	 * `owner` no longer holds — and naming a unit is part of pricing a
	 * product, not of administering the unit list. Unpaginated, so a store
	 * with more units than a page cannot silently lose some.
	 */
	unitOptions: async (): Promise<ApiResponse<UnitResponse[]>> => {
		const response =
			await api.get<ApiResponse<UnitResponse[]>>("/units/dropdown");

		return response.data;
	},
	categories: async (
		params: DatatableParams = {},
	): Promise<PaginatedApiResponse<CategoryResponse>> => {
		const response = await api.get<PaginatedApiResponse<CategoryResponse>>(
			"/categories",
			{ params: toFilterParams(params) },
		);

		return response.data;
	},
	createUnit: async (
		data: CreateUnitRequest,
	): Promise<ApiResponse<UnitResponse>> => {
		const response = await api.post<ApiResponse<UnitResponse>>("/unit", data);

		return response.data;
	},
	updateUnit: async (
		id: number,
		data: UpdateUnitRequest,
	): Promise<ApiResponse<UnitResponse>> => {
		const response = await api.patch<ApiResponse<UnitResponse>>(
			`/unit/${id}`,
			data,
		);

		return response.data;
	},
	/** Retires rather than erases — the row survives so old products still read. */
	deleteUnit: async (id: number): Promise<ApiResponse<null>> => {
		const response = await api.delete<ApiResponse<null>>(`/unit/${id}`);

		return response.data;
	},
	createCategory: async (
		data: CreateCategoryRequest,
	): Promise<ApiResponse<CategoryResponse>> => {
		const response = await api.post<ApiResponse<CategoryResponse>>(
			"/category",
			data,
		);

		return response.data;
	},
	updateCategory: async (
		id: number,
		data: UpdateCategoryRequest,
	): Promise<ApiResponse<CategoryResponse>> => {
		const response = await api.patch<ApiResponse<CategoryResponse>>(
			`/category/${id}`,
			data,
		);

		return response.data;
	},
	/** 422s while sub-categories remain — the API refuses to re-parent silently. */
	deleteCategory: async (id: number): Promise<ApiResponse<null>> => {
		const response = await api.delete<ApiResponse<null>>(`/category/${id}`);

		return response.data;
	},
};
