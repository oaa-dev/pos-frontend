"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import ProductThumb from "@/components/product-thumb";
import { useStockTransfers } from "@/hooks/use-stock-transfer";
import { cn } from "@/lib/utils";
import { StockTransferItemResponse } from "@/types";
import {
	ArrowDownLeft,
	ArrowRight,
	ArrowUpRight,
	ChevronRight,
} from "lucide-react";
import { Fragment, useState } from "react";

type Props = {
	/** The branch the report is written from. Every row is in or out of it. */
	branchId: number | undefined;
	from: string;
	to: string;
};

const PER_PAGE = 20;

/**
 * What actually moved, per line.
 *
 * The quantity is shown against the unit it was entered in — "1 box", not the
 * hundred sachets that left the shelf. That is what was carried across town,
 * and it is the number to check the delivery against. The base equivalent is in
 * the Movement Ledger for anyone reconciling stock.
 */
function TransferLines({ items }: { items: StockTransferItemResponse[] | undefined }) {
	if (!items?.length) {
		return (
			<p className="text-muted-foreground px-2 text-xs">
				No line items recorded on this transfer.
			</p>
		);
	}

	return (
		<div className="space-y-1 px-2">
			<p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
				What moved
			</p>
			<ul className="divide-border/60 divide-y">
				{items.map((item) => (
					<li
						key={item.id}
						className="flex items-center justify-between gap-4 py-1.5 text-sm"
					>
						<span className="flex min-w-0 items-center gap-2">
							<ProductThumb
								name={item.product?.name ?? ""}
								imageUrl={item.product?.image_url}
								className="size-6 shrink-0"
							/>
							<span className="truncate">
								{item.product?.name ?? `Product ${item.product_id}`}
							</span>
						</span>
						<span className="shrink-0 tabular-nums">
							{quantity(item.quantity)}{" "}
							<span className="text-muted-foreground">
								{item.product_unit?.unit?.name ?? "units"}
							</span>
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}

/** `quantity` arrives as a fixed-scale decimal string — 4 sachets is "4.000". */
function quantity(value: string) {
	const trimmed = value.includes(".")
		? value.replace(/0+$/, "").replace(/\.$/, "")
		: value;

	return trimmed || "0";
}

export function StockTransferReportView({ branchId, from, to }: Props) {
	const [page, setPage] = useState(1);

	// Which transfers are showing their lines. Several can be open at once —
	// the point of the report is comparing two of them.
	const [expanded, setExpanded] = useState<number[]>([]);

	const transfers = useStockTransfers({
		sort: "-created_at",
		page,
		perPage: PER_PAGE,
		// The lines are the "how many": without `items.productUnit.unit` a
		// quantity of 1 could be a sachet or a box of a hundred.
		include: "items.product,items.productUnit.unit",
		// `filter[...]`, not top-level params — a bare `branch_id=3` is ignored
		// by the backend's allowedFilters and returns every branch's rows.
		filters: {
			branch_id: branchId,
			transferred_from: from,
			transferred_to: to,
		},
	});

	const rows = transfers.data?.data ?? [];
	const meta = transfers.data?.meta;

	const toggle = (id: number) =>
		setExpanded((current) =>
			current.includes(id)
				? current.filter((open) => open !== id)
				: [...current, id],
		);

	// Counted over this page, not the whole range — say so rather than let the
	// numbers read as range totals.
	const incoming = rows.filter((row) => row.to_branch_id === branchId).length;

	if (!branchId) {
		return (
			<Card>
				<CardContent className="text-muted-foreground py-10 text-center">
					Select a branch to see what moved in and out of it.
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader className="flex flex-row items-center justify-between gap-4">
				<div>
					<CardTitle>Stock transfers</CardTitle>
					<p className="text-muted-foreground mt-1 text-sm">
						Everything that moved in or out of this branch. A transfer completes
						on request — the stock has already moved.
					</p>
				</div>
				{rows.length ? (
					<div className="text-muted-foreground shrink-0 text-xs">
						{incoming} in / {rows.length - incoming} out
						<span className="block">on this page</span>
					</div>
				) : null}
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="w-8" />
								<TableHead>Date</TableHead>
								<TableHead>Transfer</TableHead>
								<TableHead>From → To</TableHead>
								<TableHead>Direction</TableHead>
								<TableHead className="text-right">Items</TableHead>
								<TableHead>Notes</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{rows.map((row) => {
								const isIncoming = row.to_branch_id === branchId;
								const isOpen = expanded.includes(row.id);

								return (
									<Fragment key={row.id}>
										<TableRow
											className="cursor-pointer"
											onClick={() => toggle(row.id)}
										>
											<TableCell className="pr-0">
												<Button
													size="icon"
													variant="ghost"
													className="size-6"
													aria-label={isOpen ? "Hide items" : "Show items"}
													aria-expanded={isOpen}
													onClick={(event) => {
														// The row handles it; without this the button
														// toggles and the row toggles it straight back.
														event.stopPropagation();
														toggle(row.id);
													}}
												>
													<ChevronRight
														className={cn(
															"size-4 transition-transform",
															isOpen && "rotate-90",
														)}
													/>
												</Button>
											</TableCell>
											<TableCell className="whitespace-nowrap">
												{row.created_at ?? "--"}
											</TableCell>
											<TableCell className="font-mono text-xs">
												{row.transfer_number}
											</TableCell>
											<TableCell>
												<span className="flex items-center gap-2 text-sm">
													{row.from_branch?.name ?? "--"}
													<ArrowRight className="text-muted-foreground size-3.5 shrink-0" />
													{row.to_branch?.name ?? "--"}
												</span>
											</TableCell>
											<TableCell>
												<Badge variant={isIncoming ? "default" : "secondary"}>
													{isIncoming ? (
														<ArrowDownLeft className="size-3" />
													) : (
														<ArrowUpRight className="size-3" />
													)}
													{isIncoming ? "In" : "Out"}
												</Badge>
											</TableCell>
											<TableCell className="text-right tabular-nums">
												{row.items_count ?? row.items?.length ?? 0}
											</TableCell>
											<TableCell className="text-muted-foreground max-w-56 truncate text-xs">
												{row.notes ?? "--"}
											</TableCell>
										</TableRow>

										{isOpen ? (
											<TableRow className="hover:bg-transparent">
												<TableCell colSpan={7} className="bg-muted/40 py-3">
													<TransferLines items={row.items} />
												</TableCell>
											</TableRow>
										) : null}
									</Fragment>
								);
							})}
							{!transfers.isLoading && rows.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={7}
										className="text-muted-foreground h-24 text-center"
									>
										No stock moved in or out of this branch in this range.
									</TableCell>
								</TableRow>
							) : null}
							{transfers.isLoading ? (
								<TableRow>
									<TableCell
										colSpan={7}
										className="text-muted-foreground h-24 text-center"
									>
										Loading...
									</TableCell>
								</TableRow>
							) : null}
						</TableBody>
					</Table>
				</div>

				{meta && meta.last_page > 1 ? (
					<div className="flex items-center justify-end gap-2">
						<span className="text-muted-foreground text-xs">
							Page {meta.current_page} of {meta.last_page}
						</span>
						<Button
							size="sm"
							variant="outline"
							disabled={page <= 1}
							onClick={() => setPage((current) => current - 1)}
						>
							Previous
						</Button>
						<Button
							size="sm"
							variant="outline"
							disabled={page >= meta.last_page}
							onClick={() => setPage((current) => current + 1)}
						>
							Next
						</Button>
					</div>
				) : null}
			</CardContent>
		</Card>
	);
}
