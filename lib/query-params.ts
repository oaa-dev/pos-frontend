import { DatatableParams } from "@/types";

/**
 * Spatie QueryBuilder expects free-text and column filters as `filter[key]`.
 * Empty values are dropped rather than sent blank — an empty `filter[status]`
 * is a filter on the empty string, not the absence of one.
 */
export function toFilterParams(params: DatatableParams): Record<string, unknown> {
	return {
		page: params.page,
		per_page: params.perPage,
		sort: params.sort,
		// Top-level, not a filter — Spatie reads `include` on its own.
		...(params.include === undefined ? {} : { include: params.include }),
		// A Spatie filter, not a top-level param: the backend narrows listings
		// through `allowedFilters()`, so `store_id=3` on its own is ignored and
		// the request quietly returns every store's rows.
		...(params.storeId === undefined ? {} : { "filter[store_id]": params.storeId }),
		...Object.fromEntries(
			Object.entries(params.filters || {})
				.filter(([, value]) => value !== undefined && value !== "")
				.map(([key, value]) => [`filter[${key}]`, value]),
		),
	};
}
