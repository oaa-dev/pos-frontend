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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/datatable/datatable";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useAssignedBranch } from "@/hooks/use-branch";
import {
	useProductBatches,
	useStockMovements,
	useStocks,
} from "@/hooks/use-inventory";
import { DatatableFilters, SearchField } from "@/types";
import { ArrowLeftRight, PackagePlus, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { batchColumns, stockColumns } from "./columns";
import { movementColumns } from "./movement-columns";
import ReceiveStockDialog from "./receive-stock-dialog";
import ReorderTab from "./reorder-tab";
import AdjustStockDialog from "./adjust-stock-dialog";
import TransferFormDialog from "./transfer-form-dialog";
import Can from "@/components/can";

const ALL_BRANCHES = "all";

export default function InventoryPage() {
	// One selector for all three tabs. An owner holds branches.view-all, which
	// bypasses the repository's branch scope, so without this the three
	// branches' rows arrive merged with nothing saying which is which.
	const [selected, setSelected] = useState<string | null>(null);

	const { branches, only, isConfined } = useAssignedBranch();

	// Derived during render, never in an effect — setState in an effect
	// cascades a render, and there is nothing here to synchronise.
	//
	// Someone assigned to one branch has no choice to make: the dropdown is
	// hidden below and this is the branch every tab filters on. Without it the
	// page defaulted to "All branches", which for a tindera meant a label
	// describing one branch's data as if it were all of them, and a What to Buy
	// tab that never received a branch at all.
	const branchId = selected ?? (only ? String(only.id) : ALL_BRANCHES);

	const branchFilter = useMemo(
		() => (branchId === ALL_BRANCHES ? {} : { branch_id: branchId }),
		[branchId],
	);

	const [stockState, setStockState] = useState({
		sort: "id",
		page: 1,
		perPage: 10,
		filter: {} as DatatableFilters,
	});
	const [movementState, setMovementState] = useState({
		sort: "-occurred_at",
		page: 1,
		perPage: 10,
		filter: {} as DatatableFilters,
	});
	const [batchState, setBatchState] = useState({
		sort: "expiry_date",
		page: 1,
		perPage: 10,
		filter: { open: "1" } as DatatableFilters,
	});

	const stocks = useStocks({
		sort: stockState.sort,
		page: stockState.page,
		perPage: stockState.perPage,
		filters: { ...stockState.filter, ...branchFilter },
	});
	const movements = useStockMovements({
		sort: movementState.sort,
		page: movementState.page,
		perPage: movementState.perPage,
		filters: { ...movementState.filter, ...branchFilter },
	});
	const batches = useProductBatches({
		sort: batchState.sort,
		page: batchState.page,
		perPage: batchState.perPage,
		filters: { ...batchState.filter, ...branchFilter },
	});

	const stockSearchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			placeholder: "Product name, SKU, or PLU",
		},
		{
			type: "select" as const,
			id: "low",
			name: "Low stock",
			placeholder: "Filter",
			options: [{ value: "1", label: "Low stock only" }],
		},
	];

	const movementSearchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "q",
			name: "Search",
			placeholder: "Product or note",
		},
		{
			type: "date-range" as const,
			id: "occurred",
			name: "Date",
			placeholder: "Filter by date",
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Inventory</h1>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Stock</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>Levels & Movements</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div className="flex items-end gap-2">
					<div>
						{/* Disabled rather than hidden when there is one branch: the
						    control still says which branch these figures are, it just
						    cannot be changed. "All branches" is dropped in that case —
						    it would be a second option meaning the same thing. */}
						<Select
							value={branchId}
							disabled={isConfined}
							onValueChange={(value) => setSelected(value ?? ALL_BRANCHES)}
						>
							<SelectTrigger id="branch-filter" className="w-44">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{isConfined ? null : (
									<SelectItem value={ALL_BRANCHES}>All branches</SelectItem>
								)}
								{branches.map((branch) => (
									<SelectItem key={branch.id} value={String(branch.id)}>
										{branch.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					{/* Three actions, three permissions. Transfer is gated on
					    `inventory.transfer`, so it cannot share a wrapper with the
					    other two — and it sits before Stock in because moving stock
					    between branches is the commoner errand. */}
					<Can permission="inventory.adjust">
						<AdjustStockDialog
							trigger={
								<Button variant="outline">
									<SlidersHorizontal /> Adjust
								</Button>
							}
						/>
					</Can>
					<Can permission="inventory.transfer">
						<TransferFormDialog
							trigger={
								<Button variant="outline">
									<ArrowLeftRight /> Transfer
								</Button>
							}
						/>
					</Can>
					<Can permission="inventory.adjust">
						<ReceiveStockDialog
							trigger={
								<Button>
									<PackagePlus /> Stock in
								</Button>
							}
						/>
					</Can>
				</div>
			</div>

			<Tabs defaultValue="levels">
				<TabsList>
					<TabsTrigger value="levels">Stock Levels</TabsTrigger>
					<TabsTrigger value="batches">Batches & Expiry</TabsTrigger>
					<TabsTrigger value="movements">Movement Ledger</TabsTrigger>
					<TabsTrigger value="reorder">What to Buy</TabsTrigger>
				</TabsList>

				<TabsContent value="levels" className="mt-4">
					<DataTable
						columns={stockColumns}
						data={stocks.data?.data ?? []}
						sort={stockState.sort}
						setSort={(sort: string) =>
							setStockState((state) => ({ ...state, sort }))
						}
						filter={stockState.filter}
						setFilter={(filter: DatatableFilters) =>
							setStockState((state) => ({ ...state, filter, page: 1 }))
						}
						page={stockState.page}
						setPage={(page: number) =>
							setStockState((state) => ({ ...state, page }))
						}
						setPerPage={(perPage: number) =>
							setStockState((state) => ({ ...state, perPage }))
						}
						isLoading={stocks.isLoading}
						error={stocks.error}
						meta={stocks.data?.meta}
						searchFields={stockSearchFields}
					/>
				</TabsContent>

				<TabsContent value="batches" className="mt-4">
					<DataTable
						columns={batchColumns}
						data={batches.data?.data ?? []}
						sort={batchState.sort}
						setSort={(sort: string) =>
							setBatchState((state) => ({ ...state, sort }))
						}
						filter={batchState.filter}
						setFilter={(filter: DatatableFilters) =>
							setBatchState((state) => ({ ...state, filter, page: 1 }))
						}
						page={batchState.page}
						setPage={(page: number) =>
							setBatchState((state) => ({ ...state, page }))
						}
						setPerPage={(perPage: number) =>
							setBatchState((state) => ({ ...state, perPage }))
						}
						isLoading={batches.isLoading}
						error={batches.error}
						meta={batches.data?.meta}
						searchFields={[]}
					/>
				</TabsContent>

				<TabsContent value="movements" className="mt-4">
					<DataTable
						columns={movementColumns}
						data={movements.data?.data ?? []}
						sort={movementState.sort}
						setSort={(sort: string) =>
							setMovementState((state) => ({ ...state, sort }))
						}
						filter={movementState.filter}
						setFilter={(filter: DatatableFilters) =>
							setMovementState((state) => ({ ...state, filter, page: 1 }))
						}
						page={movementState.page}
						setPage={(page: number) =>
							setMovementState((state) => ({ ...state, page }))
						}
						setPerPage={(perPage: number) =>
							setMovementState((state) => ({ ...state, perPage }))
						}
						isLoading={movements.isLoading}
						error={movements.error}
						meta={movements.data?.meta}
						searchFields={movementSearchFields}
					/>
				</TabsContent>
				<TabsContent value="reorder" className="mt-4">
					{/* Per branch by nature: velocity in one branch says nothing
					    about another, so this needs a single branch selected. */}
					<ReorderTab
						branchId={branchId === ALL_BRANCHES ? undefined : Number(branchId)}
					/>
				</TabsContent>
			</Tabs>
		</div>
	);
}
