"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { StoreExpenseResponse } from "@/types";
import { peso } from "@/lib/money";
import Actions from "./actions";

const PAID_FROM_LABELS: Record<string, string> = {
	drawer: "Cash drawer",
	owner_pocket: "Owner's pocket",
	bank: "Bank",
};

export const columns: ColumnDef<StoreExpenseResponse>[] = [
	{
		accessorKey: "incurred_at",
		header: "Date",
	},
	{
		id: "category",
		header: "Category",
		cell: ({ row }) => row.original.category?.name ?? "—",
	},
	{
		accessorKey: "description",
		header: "Details",
		cell: ({ row }) =>
			row.original.description || (
				<span className="text-muted-foreground">—</span>
			),
	},
	{
		id: "amount",
		header: "Amount",
		cell: ({ row }) => (
			<span className="tabular-nums">{peso(row.original.amount)}</span>
		),
	},
	{
		id: "paid_from",
		header: "Paid from",
		cell: ({ row }) => (
			<div>
				<p className="text-sm">
					{PAID_FROM_LABELS[row.original.paid_from] ?? row.original.paid_from}
				</p>
				{/* Only drawer-paid money changes the shift count. */}
				{row.original.affects_drawer ? (
					<p className="text-muted-foreground text-xs">Counts against shift</p>
				) : null}
			</div>
		),
	},
	{
		id: "approved",
		header: "Approved",
		cell: ({ row }) =>
			row.original.is_approved ? (
				<Badge variant="secondary">Approved</Badge>
			) : (
				<Badge variant="outline">Pending</Badge>
			),
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions expense={row.original} />,
	},
];
