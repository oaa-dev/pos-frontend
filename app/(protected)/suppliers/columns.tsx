"use client";

import { ColumnDef } from "@tanstack/react-table";

import StatusCell from "@/components/status-cell";
import { SupplierResponse } from "@/types";
import Actions from "./actions";

export const columns: ColumnDef<SupplierResponse>[] = [
	{
		accessorKey: "name",
		header: "Supplier",
		cell: ({ row }) => (
			<div>
				<p className="text-sm">{row.original.name}</p>
				{row.original.contact_person ? (
					<p className="text-muted-foreground text-xs">
						{row.original.contact_person}
					</p>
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
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => <StatusCell value={row.getValue("status")} />,
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions supplier={row.original} />,
	},
];
