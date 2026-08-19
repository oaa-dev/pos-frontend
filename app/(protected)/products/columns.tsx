"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ProductResponse } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { StarIcon } from "lucide-react";
import ProductThumb from "@/components/product-thumb";
import Actions from "./actions";

/** Peso, the way a price is written on a shelf tag. */
export function peso(amount: string | number | undefined): string {
	if (amount === undefined) return "—";

	return new Intl.NumberFormat("en-PH", {
		style: "currency",
		currency: "PHP",
	}).format(Number(amount));
}

export const columns: ColumnDef<ProductResponse>[] = [
	{
		accessorKey: "name",
		header: "Product",
		cell: ({ row }) => (
			<div className="flex items-center gap-3">
				<ProductThumb
					name={row.original.name}
					imageUrl={row.original.image_url}
					className="size-10"
				/>
				{row.original.is_favorite ? (
					<StarIcon className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
				) : null}
				<div>
					<p className="text-sm">{row.original.name}</p>
					<p className="text-muted-foreground font-mono text-xs">
						{row.original.sku}
					</p>
				</div>
			</div>
		),
	},
	{
		id: "units",
		header: "Selling Units",
		cell: ({ row }) => {
			const units = row.original.units ?? [];

			if (units.length === 0) {
				return <span className="text-muted-foreground text-sm">—</span>;
			}

			// The tingi ladder at a glance: sachet ₱8 · strip ₱75 · box ₱700.
			return (
				<div className="flex flex-wrap gap-1">
					{units.map((unit) => (
						<Badge key={unit.id} variant="secondary" className="font-normal">
							{unit.unit?.name ?? "unit"} {peso(unit.selling_price)}
							{unit.is_base ? null : (
								<span className="text-muted-foreground ml-1">
									×{Number(unit.conversion_factor)}
								</span>
							)}
						</Badge>
					))}
				</div>
			);
		},
	},
	{
		id: "identifiers",
		header: "Barcode",
		cell: ({ row }) => {
			// Codes live on the selling units now, so a product shows one per
			// unit that has something printed on it.
			const codes = (row.original.units ?? [])
				.filter((unit) => unit.barcode)
				.map((unit) => ({ code: unit.barcode, unit: unit.unit?.abbreviation }));

			if (codes.length === 0) {
				return <span className="text-muted-foreground font-mono text-xs">—</span>;
			}

			return (
				<div className="font-mono text-xs">
					{codes.map((entry) => (
						<div key={entry.code}>
							{entry.code}
							{entry.unit ? (
								<span className="text-muted-foreground"> · {entry.unit}</span>
							) : null}
						</div>
					))}
				</div>
			);
		},
	},
	{
		id: "category",
		header: "Category",
		cell: ({ row }) =>
			row.original.category?.name ?? (
				<span className="text-muted-foreground text-sm">—</span>
			),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => {
			const isActive = row.getValue("status") === "active";

			return (
				<span className="flex items-center gap-2">
					<span
						aria-hidden
						className={cn(
							"size-1.5 shrink-0 rounded-full ring-4",
							isActive
								? "bg-emerald-500 ring-emerald-500/20"
								: "bg-muted-foreground ring-muted-foreground/20",
						)}
					/>
					<span className={cn("text-sm", !isActive && "text-muted-foreground")}>
						{isActive ? "Active" : "Inactive"}
					</span>
				</span>
			);
		},
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions product={row.original} />,
	},
];
