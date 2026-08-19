import { addressService } from "@/services/address-service";
import { useQuery } from "@tanstack/react-query";

/** PSGC reference data barely changes, so it is cached hard. */
const STALE = 1000 * 60 * 30;

export function useGetRegions() {
	return useQuery({
		queryKey: ["regions"],
		queryFn: () => addressService.getRegions(),
		staleTime: STALE,
	});
}

export function useGetProvinces(regionId: number | undefined) {
	return useQuery({
		queryKey: ["provinces", regionId],
		queryFn: () => addressService.getProvinces(regionId!),
		enabled: !!regionId,
		staleTime: STALE,
	});
}

/**
 * Cities hang off a province, or off the region directly when there is none —
 * NCR has no provinces, and without the region path no Metro Manila address
 * could be entered at all.
 */
export function useGetCities(
	provinceId: number | undefined,
	regionId?: number,
) {
	return useQuery({
		queryKey: ["cities", provinceId ?? null, regionId ?? null],
		queryFn: () => addressService.getCities({ provinceId, regionId }),
		enabled: !!provinceId || !!regionId,
		staleTime: STALE,
	});
}

export function useGetBarangays(cityId: number | undefined) {
	return useQuery({
		queryKey: ["barangays", cityId],
		queryFn: () => addressService.getBarangays(cityId!),
		enabled: !!cityId,
		staleTime: STALE,
	});
}
