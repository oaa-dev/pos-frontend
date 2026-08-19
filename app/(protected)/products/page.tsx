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
import { useProducts } from "@/hooks/use-product";
import { DatatableFilters, SearchField } from "@/types";
import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { columns } from "./columns";
import ProductFormDialog from "./product-form-dialog";
import Can from "@/components/can";

export default function ProductsPage() {
	const [sort, setSort] = useState<string>("name");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	const { data, isLoading, error } = useProducts({ sort, perPage, filters: filter, page });

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			// The backend spans name, SKU, unit barcode, and category.
			placeholder: "Name, SKU, category, or barcode",
		},
		{
			type: "select" as const,
			id: "status",
			name: "Status",
			placeholder: "Filter by status",
			options: [
				{ value: "active", label: "Active" },
				{ value: "inactive", label: "Inactive" },
			],
		},
		{
			type: "select" as const,
			id: "is_favorite",
			name: "Quick Button",
			placeholder: "Filter favorites",
			options: [
				{ value: "1", label: "Quick buttons only" },
				{ value: "0", label: "Not a quick button" },
			],
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Products</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Catalogue</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>List of Products</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					<Can permission="products.create">
						<ProductFormDialog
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
