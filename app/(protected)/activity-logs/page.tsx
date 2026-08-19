"use client";

import { useState } from "react";

import { DataTable } from "@/components/datatable/datatable";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useActivityLogs } from "@/hooks/use-activity-log";
import { DatatableFilters, SearchField } from "@/types";

import { columns } from "./columns";

/**
 * The platform operator's view of every customer's trail.
 *
 * Deliberately not narrowed to a store: `activity-logs.view` lives in
 * PLATFORM_MODULES, so the only person who can open this is the one who needs
 * to see across stores. `filter[store_id]` narrows it on request.
 *
 * A screen is also the cheapest continuous check that the write path still
 * fires — an audit log nobody looks at can stop working unnoticed.
 */
export default function ActivityLogsPage() {
	const [sort, setSort] = useState("-created_at");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState(1);
	const [perPage, setPerPage] = useState(20);

	const { data, isLoading, error } = useActivityLogs({
		sort,
		page,
		perPage,
		filters: filter,
	});

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			placeholder: "Action, reason, or who did it",
		},
		{
			type: "text" as const,
			id: "action",
			name: "Action",
			placeholder: "e.g. product.updated",
		},
		{
			type: "date-range" as const,
			id: "occurred",
			name: "Date",
			placeholder: "Filter by date",
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div>
				<h1 className="text-2xl">Activity Log</h1>
				<Breadcrumb>
					<BreadcrumbList>
						<BreadcrumbItem className="hidden md:block">
							<BreadcrumbLink href="#">Platform</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator className="hidden md:block" />
						<BreadcrumbItem>
							<BreadcrumbPage>Every recorded action</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<DataTable
				columns={columns}
				data={data?.data ?? []}
				sort={sort}
				setSort={setSort}
				filter={filter}
				setFilter={(next: DatatableFilters) => {
					setFilter(next);
					setPage(1);
				}}
				page={page}
				setPage={setPage}
				setPerPage={setPerPage}
				isLoading={isLoading}
				error={error}
				meta={data?.meta}
				searchFields={searchFields}
			/>
		</div>
	);
}
