"use client";

import { LifeBuoy } from "lucide-react";
import { useState } from "react";

import Can from "@/components/can";
import { DataTable } from "@/components/datatable/datatable";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { useSupportTickets } from "@/hooks/use-support";
import { useAuthStore } from "@/stores/authStore";
import { DatatableFilters, SearchField } from "@/types";

import { columns } from "./columns";
import TicketFormDialog from "./ticket-form-dialog";

/**
 * One screen, two audiences.
 *
 * An owner sees their own store's tickets and can raise one; the operator —
 * anyone holding `stores.view` — sees every store's. **The narrowing is the
 * API's, not this component's**: `SupportTicketRepository` scopes the listing
 * regardless of what the client sends, so the flag below only decides whether
 * to offer the "Report a problem" button.
 */
export default function SupportPage() {
	const [sort, setSort] = useState<string>("-created_at");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	// The operator answers tickets; they do not file them, and the API refuses
	// them anyway — they belong to no store.
	const isOperator = useAuthStore((state) => state.hasPermission("stores.view"));

	const { data, isLoading, error } = useSupportTickets({
		sort,
		perPage,
		filters: filter,
		page,
	});

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			placeholder: "Subject, description, or who reported it",
		},
		{
			type: "select" as const,
			id: "status",
			name: "Status",
			placeholder: "Filter by status",
			options: [
				{ value: "open", label: "Open" },
				{ value: "in_progress", label: "In progress" },
				{ value: "resolved", label: "Resolved" },
			],
		},
		{
			type: "select" as const,
			id: "category",
			name: "Type",
			placeholder: "Filter by type",
			options: [
				{ value: "bug", label: "Something is broken" },
				{ value: "question", label: "Question" },
				{ value: "billing", label: "Billing" },
				{ value: "feature", label: "Feature request" },
			],
		},
		{
			type: "select" as const,
			id: "priority",
			name: "Priority",
			placeholder: "Filter by priority",
			options: [
				{ value: "low", label: "Low" },
				{ value: "normal", label: "Normal" },
				{ value: "high", label: "Urgent" },
			],
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Support</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Help</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>
									{isOperator ? "Every store's tickets" : "Your tickets"}
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					{isOperator ? null : (
						<Can permission="support.create">
							<TicketFormDialog
								trigger={
									<Button>
										<LifeBuoy /> Report a problem
									</Button>
								}
							/>
						</Can>
					)}
				</div>
			</div>

			<DataTable
				columns={columns}
				data={data?.data ?? []}
				setSort={setSort}
				sort={sort}
				filter={filter}
				setFilter={setFilter}
				page={page}
				setPage={setPage}
				isLoading={isLoading}
				error={error}
				meta={data?.meta}
				setPerPage={setPerPage}
				searchFields={searchFields}
			/>
		</div>
	);
}
