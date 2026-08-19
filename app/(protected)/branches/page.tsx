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
import { useBranches } from "@/hooks/use-branch";
import { DatatableFilters, SearchField } from "@/types";
import { STATUS_OPTIONS } from "@/lib/status";
import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { columns } from "./columns";
import BranchFormDialog from "./branch-form-dialog";
import Can from "@/components/can";

export default function BranchesPage() {
	const [sort, setSort] = useState<string>("name");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	const { data, isLoading, error } = useBranches({ sort, perPage, filters: filter, page });

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			placeholder: "Name, code, or address",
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
					<h1 className="text-2xl">Branches</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Store Setup</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>List of Branches</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					<Can permission="branches.create">
						<BranchFormDialog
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
