"use client";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DataTable } from "@/components/datatable/datatable";
import { useUsers } from "@/hooks/use-user";
import { useFormStore } from "@/hooks/use-form-store";
import { ACCOUNT_STATUS_OPTIONS } from "@/lib/user-status";
import { DatatableFilters, SearchField } from "@/types";
import { useState } from "react";
import { columns } from "./columns";
import CreateDialog from "./create-dialog";
import Can from "@/components/can";

export default function UserPage() {
	const [sort, setSort] = useState<string>("-created_at");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(5);
	// Scoped to the actor's own store. `users` is global — membership lives on
	// `store_users` — so an unfiltered listing returns every customer's staff.
	// The operator sees that view; an owner should not.
	const { storeId } = useFormStore();

	const { data, isLoading, error } = useUsers({
		sort: sort,
		perPage: perPage,
		filters: filter,
		page: page,
		storeId,
	});

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "name",
			name: "Name",
			placeholder: "Search by name",
		},
		{
			type: "text" as const,
			id: "email",
			name: "Email",
			placeholder: "Search by email",
		},
		{
			type: "select" as const,
			id: "status",
			name: "Status",
			placeholder: "Search by status",
			options: [...ACCOUNT_STATUS_OPTIONS],
		},
		{
			type: "date-range" as const,
			id: "created_at",
			name: "Created At",
			placeholder: "Search by created at",
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">User Management</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">User Management</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>List of Users</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					<Can permission="users.create">
						<CreateDialog />
					</Can>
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
