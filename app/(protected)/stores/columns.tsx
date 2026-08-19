"use client";

import { ColumnDef } from "@tanstack/react-table";

import StatusCell from "@/components/status-cell";
import { StoreResponse } from "@/types";

import Actions from "./actions";

export const columns: ColumnDef<StoreResponse>[] = [
	{
		accessorKey: "name",
		header: "Store",
		cell: ({ row }) => (
			<div>
				<div className="font-medium">{row.original.name}</div>
				{row.original.description ? (
					<div className="text-muted-foreground text-xs">
						{row.original.description}
					</div>
				) : null}
			</div>
		),
	},
	{
		accessorKey: "slug",
		header: "Handle",
		cell: ({ row }) => (
			<span className="font-mono text-xs">{row.getValue("slug")}</span>
		),
	},
	{
		id: "owner",
		header: "Login account",
		cell: ({ row }) => {
			const owner = row.original.owner;

			// The main signal on this screen: a store with no owner is
			// half-finished and cannot be logged into.
			if (!owner) {
				return (
					<span className="text-muted-foreground text-sm">No login account</span>
				);
			}

			return (
				<div>
					<div>
						{owner.profile
							? [owner.profile.firstname, owner.profile.lastname].join(" ")
							: owner.name}
					</div>
					<div className="text-muted-foreground text-xs">{owner.email}</div>
				</div>
			);
		},
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => <StatusCell value={row.getValue("status")} />,
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions store={row.original} />,
	},
];
