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
import { useUnits } from "@/hooks/use-catalogue";
import { DatatableFilters, SearchField } from "@/types";

import { columns } from "./columns";
import UnitFormDialog from "./unit-form-dialog";

/**
 * What products are counted and sold in — piraso, sachet, sako, kilo.
 *
 * Global: units are shared by every store, so there is no store picker here.
 * They retire rather than delete — a product sold in a unit still has to
 * render its own history, so the row survives and the listing stops offering
 * it.
 */
export default function UnitsPage() {
	const [sort, setSort] = useState<string>("name");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	const { data, isLoading, error } = useUnits({ sort, perPage, filters: filter, page });

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			placeholder: "Name or abbreviation",
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Units</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Catalogue</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>List of Units</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					<Can permission="units.create">
						<UnitFormDialog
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
