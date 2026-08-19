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
import { DatatableFilters, SearchField } from "@/types";
import { STATUS_OPTIONS } from "@/lib/status";
import { useState } from "react";
import { columns } from "./columns";
import { useDiscountTypes } from "@/hooks/use-discount";
import Can from "@/components/can";
import DiscountFormDialog from "./discount-form-dialog";

export default function DiscountsPage() {
	const [sort, setSort] = useState<string>("-created_at");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(5);
	const [createOpen, setCreateOpen] = useState(false);
	const { data, isLoading, error } = useDiscountTypes({
		sort: sort,
		perPage: perPage,
		filters: filter,
		page: page,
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
			id: "slug",
			name: "Slug",
			placeholder: "Search by slug",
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
					<h1 className="text-2xl">Discounts Management</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Discounts Management</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>List of Discounts</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					{/* Was ungated while the route sat on `products.update`. It now
					    needs `discount-types.create`, so offer it to whoever holds
					    that and nobody else. */}
					<Can permission="discount-types.create">
						<DiscountFormDialog
							trigger={<button className="btn btn-primary">New Discount</button>}
							open={createOpen}
							onOpenChange={setCreateOpen}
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
