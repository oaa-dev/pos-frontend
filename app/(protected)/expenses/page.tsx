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
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/datatable/datatable";
import Can from "@/components/can";
import { useExpenses, useExpenseSummary } from "@/hooks/use-expense";
import { useAssignedBranch } from "@/hooks/use-branch";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { DatatableFilters, SearchField } from "@/types";
import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { peso } from "@/lib/money";
import { columns } from "./columns";
import ExpenseFormDialog from "./expense-form-dialog";

export default function ExpensesPage() {
	const [sort, setSort] = useState<string>("-incurred_at");
	const [filter, setFilter] = useState<DatatableFilters>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);
	const [selectedBranch, setSelectedBranch] = useState<string>("");

	const { branches, only, isConfined } = useAssignedBranch();

	// One branch means no choice to make.
	const branchId = selectedBranch ? Number(selectedBranch) : only?.id;

	const { data, isLoading, error } = useExpenses({
		sort,
		perPage,
		filters: filter,
		page,
	});
	const { data: summary } = useExpenseSummary(branchId);

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			placeholder: "Details or category",
		},
		{
			type: "select" as const,
			id: "paid_from",
			name: "Paid from",
			placeholder: "Filter",
			options: [
				{ value: "drawer", label: "Cash drawer" },
				{ value: "owner_pocket", label: "Owner's pocket" },
				{ value: "bank", label: "Bank" },
			],
		},
		{
			type: "date-range" as const,
			id: "incurred",
			name: "Date",
			placeholder: "Filter by date",
		},
	];

	const byCategory = Object.entries(summary?.data.by_category ?? {});

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Store Expenses</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Operations</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>Operating costs</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div className="flex flex-wrap gap-2">
					{/* The value is `branchId`, not `selectedBranch`: with one
					    branch the filter is already narrowed to it, and showing the
					    "All branches" placeholder over those rows was a label
					    contradicting its own data. Disabled in that case — there is
					    nothing else to pick. */}
					<Select
						value={branchId ? String(branchId) : ""}
						disabled={isConfined}
						onValueChange={(value) => setSelectedBranch(value ?? "")}
					>
						<SelectTrigger className="w-44">
							<SelectValue placeholder="All branches" />
						</SelectTrigger>
						<SelectContent>
							{branches.map((branch) => (
								<SelectItem key={branch.id} value={String(branch.id)}>
									{branch.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Can permission="expenses.create">
						<ExpenseFormDialog
							trigger={
								<Button>
									<PlusCircle /> Record expense
								</Button>
							}
						/>
					</Can>
				</div>
			</div>

			{/* This month's spend — the number that turns margin into profit. */}
			{summary ? (
				<Card>
					<CardContent className="pt-6">
						<div className="flex flex-wrap items-baseline justify-between gap-4">
							<div>
								<p className="text-muted-foreground text-sm">
									Spent this month
								</p>
								<p className="text-3xl font-semibold tabular-nums">
									{peso(summary.data.total)}
								</p>
							</div>
							<div className="flex flex-wrap gap-4">
								{byCategory.slice(0, 5).map(([name, amount]) => (
									<div key={name}>
										<p className="text-muted-foreground text-xs">{name}</p>
										<p className="tabular-nums">{peso(amount)}</p>
									</div>
								))}
							</div>
						</div>
					</CardContent>
				</Card>
			) : null}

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
