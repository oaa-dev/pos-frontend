import { useQuery } from "@tanstack/react-query";

import { activityLogService } from "@/services/activity-log-service";
import { DatatableParams } from "@/types";

export function useActivityLogs(params: DatatableParams) {
	return useQuery({
		queryKey: ["activity-logs", params],
		queryFn: () => activityLogService.list(params),
	});
}
