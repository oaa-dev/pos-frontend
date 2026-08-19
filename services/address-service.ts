import {
	BarangayResponse,
	CityResponse,
	PaginatedApiResponse,
	ProvinceResponse,
	RegionResponse,
} from "@/types";
import api from "@/lib/axios";

/**
 * PSGC reference lookups.
 *
 * Two things these endpoints demand that are easy to get wrong, and both were
 * wrong here before:
 *
 * 1. Spatie QueryBuilder only reads `filter[key]`. A bare `province_id` param
 *    is silently ignored — the request succeeds and returns every row, so it
 *    looks like "the dropdown lists the wrong places" rather than an error.
 * 2. These are paginated (`paginatedResponse`) and default to 15 rows, so a
 *    barangay list would quietly truncate without an explicit per_page.
 */
const PER_PAGE = 500;

export const addressService = {
	getRegions: async (): Promise<PaginatedApiResponse<RegionResponse>> => {
		const response = await api.get<PaginatedApiResponse<RegionResponse>>(
			"/regions",
			{ params: { per_page: PER_PAGE, sort: "name" } },
		);

		return response.data;
	},

	getProvinces: async (
		regionId: number,
	): Promise<PaginatedApiResponse<ProvinceResponse>> => {
		const response = await api.get<PaginatedApiResponse<ProvinceResponse>>(
			"/provinces",
			{
				params: {
					"filter[region_id]": regionId,
					per_page: PER_PAGE,
					sort: "name",
				},
			},
		);

		return response.data;
	},

	/**
	 * Cities filter by province **or** region.
	 *
	 * NCR has no provinces, which is why `cities` carries a direct `region_id`
	 * and `addresses.province_id` is nullable. Without the region path, no
	 * Metro Manila address could be entered at all.
	 */
	getCities: async (params: {
		provinceId?: number;
		regionId?: number;
	}): Promise<PaginatedApiResponse<CityResponse>> => {
		const filters: Record<string, number> = {};

		if (params.provinceId) {
			filters["filter[province_id]"] = params.provinceId;
		} else if (params.regionId) {
			filters["filter[region_id]"] = params.regionId;
		}

		const response = await api.get<PaginatedApiResponse<CityResponse>>(
			"/cities",
			{ params: { ...filters, per_page: PER_PAGE, sort: "name" } },
		);

		return response.data;
	},

	getBarangays: async (
		cityId: number,
	): Promise<PaginatedApiResponse<BarangayResponse>> => {
		const response = await api.get<PaginatedApiResponse<BarangayResponse>>(
			"/barangays",
			{
				params: {
					"filter[city_id]": cityId,
					per_page: PER_PAGE,
					sort: "name",
				},
			},
		);

		return response.data;
	},
};
