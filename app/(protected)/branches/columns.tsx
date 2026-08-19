"use client";

import { ColumnDef } from "@tanstack/react-table";

import StatusCell from "@/components/status-cell";
import { BranchResponse } from "@/types";
import { cn } from "@/lib/utils";
import Actions from "./actions";

export const columns: ColumnDef<BranchResponse>[] = [
	{
		accessorKey: "name",
		header: "Branch",
	},
	{
		accessorKey: "code",
		header: "Code",
		cell: ({ row }) => (
			<span className="font-mono text-xs">{row.getValue("code")}</span>
		),
	},
	{
		id: "address",
		header: "Address",
		cell: ({ row }) => {
			// The key is present but null when the branch has no address yet —
			// the API distinguishes "not loaded" from "none".
			const address = row.original.address;

			if (!address) {
				return <span className="text-muted-foreground text-sm">—</span>;
			}

			return (
				<span className="text-sm">
					{[address.address_line, address.barangay?.name, address.city?.name]
						.filter(Boolean)
						.join(", ") || "—"}
				</span>
			);
		},
	},
	{
		accessorKey: "users_count",
		header: "Tindera",
		cell: ({ row }) => row.original.users_count ?? 0,
	},
	{
		accessorKey: "phone",
		header: "Phone",
		cell: ({ row }) =>
			row.getValue("phone") || (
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
		cell: ({ row }) => <Actions branch={row.original} />,
	},
];
