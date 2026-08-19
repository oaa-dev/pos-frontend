"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";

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
import { useManagedStores } from "@/hooks/use-store-management";
import { STATUS_OPTIONS } from "@/lib/status";
import { DatatableFilters, SearchField } from "@/types";

import { columns } from "./columns";
import StoreFormDialog from "./store-form-dialog";

/**
 * Every customer's store — the operator's screen, not a tenant's.
 *
 * `can:stores.*` is the entire guard behind this: `Store` carries no scope, so
 * the API returns every row to anyone holding those permissions. Only
 * `superadmin` does.
 */
export default function StoresPage() {
	const [sort, setSort] = useState<string>("name");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	const { data, isLoading, error } = useManagedStores({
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
			placeholder: "Name, handle, owner, or phone",
		},
		{
			type: "select" as const,
			id: "status",
			name: "Status",
			placeholder: "Filter by status",
			options: STATUS_OPTIONS,
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Stores</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Platform</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>List of Stores</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					<Can permission="stores.create">
						<StoreFormDialog
							trigger={
								<Button>
									<PlusCircle /> Add New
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
