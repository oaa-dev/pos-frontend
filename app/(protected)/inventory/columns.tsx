"use client";

import { ColumnDef } from "@tanstack/react-table";
import { BranchProductStockResponse, ProductBatchResponse } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import BranchName from "./branch-name";

/** Trims trailing zeros so 24.000 reads as 24 and 0.250 as 0.25. */
export function qty(value: string | number | undefined): string {
	if (value === undefined) return "—";

	return String(Number(value));
}

export const stockColumns: ColumnDef<BranchProductStockResponse>[] = [
	{
		id: "product",
		header: "Product",
		cell: ({ row }) => (
			<div>
				<p className="text-sm">{row.original.product?.name ?? "—"}</p>
				<p className="text-muted-foreground text-xs">
					{row.original.branch?.name}
				</p>
			</div>
		),
	},
	{
		id: "on_hand",
		header: "On Hand",
		cell: ({ row }) => (
			<span className="tabular-nums">
				{qty(row.original.quantity_on_hand)}{" "}
				<span className="text-muted-foreground text-xs">
					{row.original.product?.base_unit?.abbreviation ?? ""}
				</span>
			</span>
		),
	},
	{
		id: "reorder_point",
		header: "Reorder At",
		cell: ({ row }) =>
			Number(row.original.reorder_point) > 0 ? (
				<span className="tabular-nums">{qty(row.original.reorder_point)}</span>
			) : (
				<span className="text-muted-foreground text-sm">not set</span>
			),
	},
	{
		id: "average_cost",
		header: "Avg Cost",
		cell: ({ row }) =>
			// Absent entirely unless the viewer holds products.cost.
			row.original.average_cost !== undefined ? (
				<span className="tabular-nums">
					₱{Number(row.original.average_cost).toFixed(2)}
				</span>
			) : (
				<span className="text-muted-foreground text-sm">hidden</span>
			),
	},
	{
		id: "is_low",
		header: "Status",
		cell: ({ row }) =>
			row.original.is_low ? (
				<Badge variant="destructive">Low stock</Badge>
			) : (
				<Badge variant="secondary">OK</Badge>
			),
	},
];

export const batchColumns: ColumnDef<ProductBatchResponse>[] = [
	{
		id: "product",
		header: "Product",
		cell: ({ row }) => row.original.product?.name ?? "—",
	},
	{
		id: "branch",
		header: "Branch",
		cell: ({ row }) => (
			<span className="text-sm">
				<BranchName id={row.original.branch_id} />
			</span>
		),
	},
	{
		id: "expiry",
		header: "Expiry",
		cell: ({ row }) => {
			const days = row.original.days_to_expiry;

			if (row.original.expiry_date === null) {
				return <span className="text-muted-foreground text-sm">no expiry</span>;
			}

			return (
				<div>
					<p className="text-sm">{row.original.expiry_date}</p>
					<p
						className={cn(
							"text-xs",
							days !== null && days < 0
								? "text-destructive"
								: days !== null && days <= 7
									? "text-amber-600"
									: "text-muted-foreground",
						)}
					>
						{days === null
							? ""
							: days < 0
								? `expired ${Math.abs(days)}d ago`
								: `in ${days}d`}
					</p>
				</div>
			);
		},
	},
	{
		id: "remaining",
		header: "Remaining",
		cell: ({ row }) => (
			<span className="tabular-nums">{qty(row.original.quantity_remaining)}</span>
		),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge variant={row.original.status === "open" ? "secondary" : "outline"}>
				{row.original.status}
			</Badge>
		),
	},
];
