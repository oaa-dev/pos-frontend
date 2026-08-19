"use client";

import { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import StatusCell from "@/components/status-cell";
import { DiscountTypeResponse } from "@/types";

import Actions from "./actions";

export const columns: ColumnDef<DiscountTypeResponse>[] = [
	{
		accessorKey: "name",
		header: "Discount",
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<span className="text-sm">{row.original.name}</span>
				{/* Statutory rows cannot be re-rated or deleted, so say so here
				    rather than only failing when someone tries. */}
				{row.original.is_system ? (
					<Badge variant="secondary">Statutory</Badge>
				) : null}
			</div>
		),
	},
	{
		accessorKey: "slug",
		header: "Slug",
		cell: ({ row }) => (
			<span className="font-mono text-xs">{row.getValue("slug")}</span>
		),
	},
	{
		id: "percentage",
		header: "Rate",
		cell: ({ row }) =>
			row.original.percentage === null ? (
				// Null means the amount is keyed in at the till instead.
				<span className="text-muted-foreground text-sm">Entered at till</span>
			) : (
				<span className="tabular-nums">{row.original.percentage}%</span>
			),
	},
	{
		id: "requires_identification",
		header: "ID required",
		cell: ({ row }) =>
			row.original.requires_identification ? (
				<Badge variant="outline">Logbook</Badge>
			) : (
				<span className="text-muted-foreground text-sm">—</span>
			),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => <StatusCell value={row.getValue("status")} />,
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions discount={row.original} />,
	},
];
