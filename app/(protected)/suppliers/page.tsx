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
import { useSuppliers } from "@/hooks/use-supplier";
import { DatatableFilters, SearchField } from "@/types";
import { STATUS_OPTIONS } from "@/lib/status";
import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { columns } from "./columns";
import SupplierFormDialog from "./supplier-form-dialog";

export default function SuppliersPage() {
	const [sort, setSort] = useState<string>("name");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	const { data, isLoading, error } = useSuppliers({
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
			placeholder: "Name, contact, or phone",
		},
		{
			type: "select" as const,
			id: "status",
			name: "Status",
			placeholder: "Filter",
			options: STATUS_OPTIONS,
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Suppliers</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Store Setup</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>Supplier list</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div className="flex flex-wrap gap-2">
					<Can permission="suppliers.create">
						<SupplierFormDialog
							trigger={
							<Button>
								<PlusCircle /> New supplier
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
