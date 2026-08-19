"use client";

import { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { ActivityLogResponse } from "@/types";

/** `{"name":"A"} → name: A`, and an em dash when there is nothing. */
function summarise(values: Record<string, unknown> | null) {
	if (!values || Object.keys(values).length === 0) return "—";

	return Object.entries(values)
		.map(([key, value]) => `${key}: ${value === null ? "—" : String(value)}`)
		.join(", ");
}

export const columns: ColumnDef<ActivityLogResponse>[] = [
	{
		accessorKey: "created_at",
		header: "When",
		cell: ({ row }) => (
			<span className="whitespace-nowrap text-xs">
				{row.original.created_at ?? "—"}
			</span>
		),
	},
	{
		id: "causer",
		header: "Who",
		cell: ({ row }) => (
			<div className="min-w-0">
				{/* Null once the account is deleted — the entry outlives it, which
				    is the point of an audit trail. */}
				<div className="truncate text-sm">
					{row.original.causer?.name ?? "Deleted account"}
				</div>
				<div className="text-muted-foreground truncate text-xs">
					{row.original.causer?.email ?? `user #${row.original.user_id ?? "?"}`}
				</div>
			</div>
		),
	},
	{
		accessorKey: "action",
		header: "Action",
		cell: ({ row }) => (
			<Badge variant="secondary" className="font-mono text-xs">
				{row.original.action}
			</Badge>
		),
	},
	{
		id: "subject",
		header: "Subject",
		cell: ({ row }) =>
			row.original.subject_type ? (
				<span className="text-sm">
					{row.original.subject_type}
					<span className="text-muted-foreground"> #{row.original.subject_id}</span>
				</span>
			) : (
				<span className="text-muted-foreground">—</span>
			),
	},
	{
		id: "store",
		header: "Store",
		cell: ({ row }) => (
			// Null is a genuinely global action — a role edit — not an unknown one.
			<span className="text-sm">{row.original.store?.name ?? "Platform"}</span>
		),
	},
	{
		id: "change",
		header: "Change",
		cell: ({ row }) => (
			<div className="max-w-md space-y-0.5 text-xs">
				<div className="text-muted-foreground truncate">
					from {summarise(row.original.old_values)}
				</div>
				<div className="truncate">to {summarise(row.original.new_values)}</div>
				{row.original.reason ? (
					<div className="text-muted-foreground truncate italic">
						“{row.original.reason}”
					</div>
				) : null}
			</div>
		),
	},
];
