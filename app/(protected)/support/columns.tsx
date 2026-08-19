"use client";

import { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { SupportTicketResponse, SupportTicketStatus } from "@/types";

import Actions from "./actions";

/** Where the ticket is, not merely what was clicked. */
const STATUS: Record<SupportTicketStatus, { variant: "default" | "secondary" | "outline" }> = {
	open: { variant: "default" },
	in_progress: { variant: "secondary" },
	resolved: { variant: "outline" },
};

export const columns: ColumnDef<SupportTicketResponse>[] = [
	{
		accessorKey: "subject",
		header: "Subject",
		cell: ({ row }) => (
			<div className="min-w-0 max-w-72">
				<div className="truncate font-medium">{row.original.subject}</div>
				<div className="text-muted-foreground truncate text-xs">
					{/* Null once the account is deleted; the ticket stays answerable. */}
					{row.original.reporter?.name ?? "Deleted account"}
				</div>
			</div>
		),
	},
	{
		id: "store",
		header: "Store",
		// Shown to everyone: an owner sees only their own store's tickets, so
		// this reads as confirmation rather than noise, and the operator needs it.
		cell: ({ row }) => (
			<span className="text-sm">{row.original.store?.name ?? "—"}</span>
		),
	},
	{
		accessorKey: "category",
		header: "Type",
		cell: ({ row }) => (
			<span className="text-sm">{row.original.category_label}</span>
		),
	},
	{
		accessorKey: "priority",
		header: "Priority",
		cell: ({ row }) => (
			<Badge variant={row.original.priority === "high" ? "destructive" : "outline"}>
				{row.original.priority_label}
			</Badge>
		),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge variant={(STATUS[row.original.status] ?? STATUS.open).variant}>
				{row.original.status_label}
			</Badge>
		),
	},
	{
		accessorKey: "replies_count",
		header: "Replies",
		cell: ({ row }) => (
			<span className="tabular-nums">{row.original.replies_count ?? 0}</span>
		),
	},
	{
		accessorKey: "created_at",
		header: "Opened",
		cell: ({ row }) => (
			<span className="text-muted-foreground whitespace-nowrap text-xs">
				{row.original.created_at ?? "—"}
			</span>
		),
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions ticket={row.original} />,
	},
];
