import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";

import { PaginationMeta, SearchField } from "@/types";
import {
	ColumnDef,
	flexRender,
	getCoreRowModel,
	getPaginationRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { Menu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import Pagination from "./pagination";
import DatatableToolbar from "./datatable-toolbar";

interface DataTableProps<TData, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	setSort?: (sort: string) => void;
	sort: string;
	filter: Record<string, any>;
	setFilter: (filter: Record<string, any>) => void;
	page: number;
	setPage: (page: number) => void;
	setPerPage: (perPage: number) => void;
	meta?: PaginationMeta;
	isLoading: boolean;
	error: any;
	searchFields: SearchField[];
}

export function DataTable<TData, TValue>({
	columns,
	data,
	setSort,
	sort,
	filter,
	setFilter,
	page,
	setPage,
	setPerPage,
	meta,
	isLoading,
	error,
	searchFields,
}: DataTableProps<TData, TValue>) {
	const [filterValues, setFilterValues] = useState<Record<string, any>>({});

	const table = useReactTable({
		data,
		columns,
		getPaginationRowModel: getPaginationRowModel(),
		getCoreRowModel: getCoreRowModel(),
		manualPagination: true,
		pageCount: meta?.last_page ?? 1,
		state: {
			pagination: {
				pageIndex: page - 1,
				pageSize: 15,
			},
		},
	});

	return (
		<div>
			<DatatableToolbar
				searchFields={searchFields}
				setFilter={setFilter}
				filter={filter}
				setPerPage={setPerPage}
				setFilterValues={setFilterValues}
				filterValues={filterValues}
			/>

			<div className="overflow-hiidden rounded-md border">
				<Table className="w-full min-w-[52rem] border-collapse text-left">
					<TableHeader>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id} className="border-b border-border">
								{headerGroup.headers.map((header) => {
									return (
										<TableHead
											key={header.id}
											onClick={() => {
												const columnId = header.column.id;
												if (!setSort) return;
												if (!header.column.getCanSort()) return;

												if (sort === columnId) {
													setSort(`-${columnId}`);
												} else {
													setSort(columnId);
												}
											}}
											className={`sticky left-0 bg-card px-5 py-3 ${
												header.column.getCanSort()
													? "cursor-pointer select-none"
													: ""
											}`}
										>
											{header.isPlaceholder
												? null
												: flexRender(
														header.column.columnDef.header,
														header.getContext(),
													)}

											{header.column.getCanSort() && (
												<span>
													{sort === header.column.id ? (
														<span> 🔼</span>
													) : sort === `-${header.column.id}` ? (
														<span> 🔽</span>
													) : (
														""
													)}
												</span>
											)}
										</TableHead>
									);
								})}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{isLoading ? (
							<TableRow>
								<TableCell colSpan={columns.length} className="text-center">
									Loading...
								</TableCell>
							</TableRow>
						) : error ? (
							<TableRow>
								<TableCell colSpan={columns.length} className="text-center">
									Error: {error.message || "An error occurred."}
								</TableCell>
							</TableRow>
						) : table.getRowModel().rows?.length ? (
							table.getRowModel().rows.map((row) => (
								<TableRow
									key={row.id}
									data-state={row.getIsSelected() && "selected"}
									className="border-b border-border last:border-b-0 hover:bg-muted/40"
								>
									{row.getVisibleCells().map((cell) => (
										<TableCell
											key={cell.id}
											className="sticky left-0 bg-card px-5 py-3.5 text-left font-normal"
										>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className="h-24 text-center"
								>
									No results.
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>

			{meta && <Pagination meta={meta} page={page} setPage={setPage} />}
		</div>
	);
}
