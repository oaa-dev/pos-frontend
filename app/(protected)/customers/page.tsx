"use client";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/datatable/datatable";
import Can from "@/components/can";
import { useCustomers } from "@/hooks/use-customer";
import { DatatableFilters, SearchField } from "@/types";
import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { columns } from "./columns";
import CustomerFormDialog from "./customer-form-dialog";

export default function CustomersPage() {
	const [sort, setSort] = useState<string>("name");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	const { data, isLoading, error } = useCustomers({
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
			// The backend spans name, nickname, and phone in one filter.
			placeholder: "Nickname, name, or phone",
		},
		{
			type: "select" as const,
			id: "owing",
			name: "Owing",
			placeholder: "Filter",
			options: [{ value: "1", label: "With balance only" }],
		},
		{
			type: "select" as const,
			id: "is_blocked",
			name: "Blocked",
			placeholder: "Filter",
			options: [
				{ value: "1", label: "Blocked" },
				{ value: "0", label: "Allowed" },
			],
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Customers &amp; Utang</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Credit</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>Customer list</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div className="flex flex-wrap gap-2">
					<Can permission="customers.create">
						<CustomerFormDialog
							trigger={
								<Button>
									<PlusCircle /> New customer
								</Button>
							}
						/>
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
