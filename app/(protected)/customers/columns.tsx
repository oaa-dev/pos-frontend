"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollTextIcon } from "lucide-react";
import { CustomerResponse } from "@/types";
import { peso } from "@/lib/money";
import { cn } from "@/lib/utils";
import Actions from "./actions";

export const columns: ColumnDef<CustomerResponse>[] = [
	{
		id: "name",
		header: "Customer",
		cell: ({ row }) => (
			<div>
				{/* The palayaw leads — it is how the tindera knows them. */}
				<p className="text-sm">
					{row.original.nickname ?? row.original.name}
				</p>
				{row.original.nickname ? (
					<p className="text-muted-foreground text-xs">{row.original.name}</p>
				) : null}
			</div>
		),
	},
	{
		accessorKey: "phone",
		header: "Phone",
		cell: ({ row }) =>
			row.original.phone || (
				<span className="text-muted-foreground text-sm">—</span>
			),
	},
	{
		id: "current_balance",
		header: "Balance",
		cell: ({ row }) => {
			const balance = Number(row.original.current_balance);

			return (
				<span
					className={cn(
						"tabular-nums",
						balance > 0 && "text-destructive",
						// Negative means they are in credit, not in debt.
						balance < 0 && "text-emerald-600",
					)}
				>
					{peso(balance)}
				</span>
			);
		},
	},
	{
		id: "status",
		header: "Status",
		cell: ({ row }) =>
			row.original.is_blocked ? (
				<Badge variant="destructive">Blocked</Badge>
			) : Number(row.original.current_balance) > 0 ? (
				<Badge variant="secondary">Owing</Badge>
			) : (
				<Badge variant="outline">Clear</Badge>
			),
	},
	{
		id: "statement",
		cell: ({ row }) => (
			<Button
				variant="ghost"
				size="sm"
				render={
					<Link
						href={
							row.original.store_id
								? `/customers/${row.original.id}?store_id=${row.original.store_id}`
								: `/customers/${row.original.id}`
							}
					>
						<ScrollTextIcon className="size-4" />
						Statement
					</Link>
				}
			/>
		),
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions customer={row.original} />,
	},
];
