"use client";

import { ColumnDef } from "@tanstack/react-table";

import { UnitResponse } from "@/types";

import Actions from "./actions";

export const columns: ColumnDef<UnitResponse>[] = [
	{
		accessorKey: "name",
		header: "Unit",
	},
	{
		accessorKey: "abbreviation",
		header: "Abbreviation",
		cell: ({ row }) =>
			row.getValue("abbreviation") || (
				<span className="text-muted-foreground text-sm">—</span>
			),
	},
	{
		accessorKey: "allows_fraction",
		header: "Fractions",
		cell: ({ row }) => (
			// Half a kilo is a real quantity; half an itlog is not, and this is
			// what keeps a suggested reorder quantity whole.
			<span className="text-muted-foreground text-sm">
				{row.getValue("allows_fraction") ? "Allowed" : "Whole only"}
			</span>
		),
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions unit={row.original} />,
	},
];
