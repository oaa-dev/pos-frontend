"use client";

import { ColumnDef } from "@tanstack/react-table";
import { StockMovementResponse } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { peso } from "@/lib/money";
import BranchName from "./branch-name";

/** Human labels for the ledger's movement types. */
const TYPE_LABELS: Record<string, string> = {
	opening_balance: "Opening balance",
	purchase_receipt: "Delivery",
	sale: "Sale",
	sale_void: "Void reversal",
	return_in: "Customer return",
	supplier_return_out: "Supplier return",
	adjustment_in: "Adjustment in",
	adjustment_out: "Adjustment out",
	transfer_in: "Transfer in",
	transfer_out: "Transfer out",
	spoilage: "Spoilage",
	expiry_writeoff: "Expired",
	personal_use: "Personal use",
	freebie: "Freebie",
	repack_in: "Repack in",
	repack_out: "Repack out",
};

export const movementColumns: ColumnDef<StockMovementResponse>[] = [
	{
		accessorKey: "occurred_at",
		header: "When",
		cell: ({ row }) => (
			<span className="text-sm">{row.original.occurred_at}</span>
		),
	},
	{
		id: "product",
		header: "Product",
		cell: ({ row }) => row.original.product?.name ?? "—",
	},
	{
		id: "branch",
		header: "Branch",
		cell: ({ row }) => (
			<span className="text-sm">
				<BranchName id={row.original.branch_id} />
			</span>
		),
	},
	{
		accessorKey: "type",
		header: "Reason",
		cell: ({ row }) => (
			<Badge variant="outline">
				{TYPE_LABELS[row.original.type] ?? row.original.type}
			</Badge>
		),
	},
	{
		id: "quantity_entered",
		header: "Qty entered",
		cell: ({ row }) => {
			const entered = Number(row.original.quantity_entered);
			const base = Number(row.original.quantity_base);

			// A FEFO issue that spans batches writes one row per batch, and
			// `StockService` records the entered quantity on the *first* of them
			// only — splitting it across batches would double-count on replay.
			// The others hold zero, which is a continuation, not "nothing moved".
			if (entered === 0 && base !== 0) {
				return (
					<span className="text-muted-foreground text-sm" title="Continues the movement above">
						—
					</span>
				);
			}

			// Unsigned on purpose: this is what the tindera typed, not a signed
			// delta. `quantity_base` beside it carries the direction.
			return (
				<span className="tabular-nums">
					{entered}
					{/* `product_unit` is whenLoaded, so it can be absent entirely. */}
					{row.original.product_unit?.unit?.name ? (
						<span className="text-muted-foreground">
							{" "}
							{row.original.product_unit.unit.name}
						</span>
					) : null}
				</span>
			);
		},
	},
	{
		id: "unit_cost_entered",
		header: "Cost/unit",
		cell: ({ row }) => {
			// Withheld by the API from anyone without `products.cost`, so the key
			// is missing rather than null.
			if (row.original.unit_cost === undefined) {
				return <span className="text-muted-foreground text-sm">—</span>;
			}

			// The entered figure, against the unit in the column beside it — a
			// ₱11 dosena reads as ₱11.00, not the ₱0.9167 a piraso that FIFO
			// costs against. That is the number on the supplier's invoice, which
			// is what reconciling a row means.
			//
			// Null on an issue: nobody typed a cost for a sale, the batch decided
			// it. The base figure is shown there instead.
			const entered = row.original.unit_cost_entered;

			return (
				<span className="tabular-nums">
					{peso(entered ?? row.original.unit_cost)}
					{entered === null || entered === undefined ? (
						<span className="text-muted-foreground text-xs"> /base</span>
					) : null}
				</span>
			);
		},
	},
	{
		id: "quantity",
		header: "Qty (base)",
		cell: ({ row }) => {
			// Signed: negative left the shelf, positive arrived.
			const amount = Number(row.original.quantity_base);

			return (
				<span
					className={cn(
						"tabular-nums",
						amount < 0 ? "text-destructive" : "text-emerald-600",
					)}
				>
					{amount > 0 ? "+" : ""}
					{amount}
				</span>
			);
		},
	},
	{
		id: "user",
		header: "By",
		cell: ({ row }) =>
			row.original.user?.name ?? (
				<span className="text-muted-foreground text-sm">system</span>
			),
	},
	{
		accessorKey: "note",
		header: "Note",
		cell: ({ row }) =>
			row.original.note || <span className="text-muted-foreground">—</span>,
	},
];
