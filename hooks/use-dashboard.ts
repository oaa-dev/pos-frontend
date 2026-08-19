import { dashboardService } from "@/services/dashboard-service";
import { useQuery } from "@tanstack/react-query";

/**
 * The landing screen's single call.
 *
 * Short stale time: takings change as sales happen, and a dashboard showing
 * this morning's figures at closing time is worse than one that pauses to
 * refetch.
 */
export function useDashboardOverview(days: number) {
	return useQuery({
		queryKey: ["dashboard", "overview", days],
		queryFn: () => dashboardService.overview(days),
		staleTime: 1000 * 60,
	});
}
