"use client";

import { ColumnDef } from "@tanstack/react-table";

import { CategoryResponse } from "@/types";

import Actions from "./actions";

export const columns: ColumnDef<CategoryResponse>[] = [
	{
		accessorKey: "name",
		header: "Category",
	},
	{
		accessorKey: "slug",
		header: "Slug",
		cell: ({ row }) => (
			<span className="font-mono text-xs">{row.getValue("slug")}</span>
		),
	},
	{
		id: "parent",
		header: "Parent",
		cell: ({ row }) =>
			// The API eager-loads `parent`, so the name no longer has to be
			// resolved client-side against a capped list of 100 rows.
			row.original.parent?.name ?? (
				<span className="text-muted-foreground text-sm">—</span>
			),
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions category={row.original} />,
	},
];
