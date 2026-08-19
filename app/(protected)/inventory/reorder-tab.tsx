"use client";

import Can from "@/components/can";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useReorderReport, useSaveReorderPoints } from "@/hooks/use-inventory";
import { ReorderRow } from "@/services/inventory-service";
import { CircleAlert, Save } from "lucide-react";
import { useState } from "react";

function daysAgo(days: number) {
	const date = new Date();
	date.setDate(date.getDate() - days);

	return date.toISOString().slice(0, 10);
}

/** Trims trailing zeros so 24.000 reads as 24. */
function num(value: string | null | undefined): string {
	if (value === null || value === undefined) return "—";

	return String(Number(value));
}

/**
 * A rate is almost never whole, and four decimals of it are noise at a
 * counter. Display only — the figure it was computed from keeps full
 * precision.
 */
function rate(value: string | null | undefined): string {
	if (value === null || value === undefined) return "—";

	return Number(value).toFixed(2);
}

/**
 * "Should I buy this, and how much?"
 *
 * Sales velocity beside stock on hand. Every other screen holds one half of
 * this comparison; nothing held both, which is the decision the owner actually
 * makes when restocking.
 */
export default function ReorderTab({ branchId }: { branchId?: number }) {
	const [from, setFrom] = useState(daysAgo(30));
	const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
	const [coverDays, setCoverDays] = useState("14");

	// Only the rows the operator has overridden; everything else submits the
	// figure the report computed.
	const [edits, setEdits] = useState<Record<number, string>>({});

	const { data, isLoading } = useReorderReport(branchId, {
		from,
		to,
		cover_target_days: Number(coverDays) || 14,
	});
	const save = useSaveReorderPoints(branchId);

	const report = data?.data;
	const rows = report?.rows ?? [];

	// Seeded from what is saved, not from a computed proposal — the reorder
	// point is the owner's own number.
	const pointFor = (row: ReorderRow) => edits[row.product_id] ?? row.reorder_point;

	const saveOne = (row: ReorderRow) =>
		save.mutate([
			{
				product_id: row.product_id,
				reorder_point: Number(pointFor(row)),
				reorder_quantity: Number(row.suggested_base),
			},
		]);

	if (!branchId) {
		return (
			<p className="text-muted-foreground p-4 text-sm">
				Pick a single branch — velocity in one branch says nothing about
				another, so there is no all-branches view.
			</p>
		);
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-end gap-2">
				<div>
					<Label htmlFor="reorder-from" className="text-xs">
						From
					</Label>
					<Input
						id="reorder-from"
						type="date"
						value={from}
						onChange={(event) => setFrom(event.target.value)}
					/>
				</div>
				<div>
					<Label htmlFor="reorder-to" className="text-xs">
						To
					</Label>
					<Input
						id="reorder-to"
						type="date"
						value={to}
						onChange={(event) => setTo(event.target.value)}
					/>
				</div>
				<div>
					<Label htmlFor="cover-days" className="text-xs">
						Stock me for (days)
					</Label>
					<Input
						id="cover-days"
						type="number"
						min={1}
						max={365}
						className="w-32"
						value={coverDays}
						onChange={(event) => setCoverDays(event.target.value)}
					/>
				</div>


			</div>

			{report?.low_confidence ? (
				<div className="text-muted-foreground flex items-center gap-2 rounded-md border p-3 text-sm">
					<CircleAlert className="size-4" />
					{report.days} days is a short window — the daily average is a weak
					guide. Widen the range for a steadier figure.
				</div>
			) : null}

			{/* Saying this once is cheaper than the owner wondering why alerts
			    suddenly appeared everywhere. */}
			<p className="text-muted-foreground text-xs">
				<strong>Stock me for</strong> is how many days of stock Buy fills you
				back up to. <strong>Reorder point</strong> is a quantity you set
				yourself — the level at which a product starts showing as low on
				Stock Levels. Leave it at 0 for anything you do not want warnings
				about.
			</p>

			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Product</TableHead>
						<TableHead className="text-right">Sold</TableHead>
						<TableHead className="text-right">Avg/day</TableHead>
						<TableHead className="text-right">On hand</TableHead>
						<TableHead className="text-right">Days cover</TableHead>
						<TableHead className="text-right">Buy</TableHead>
						<TableHead className="text-right">Reorder point</TableHead>
						<TableHead className="w-12" />
					</TableRow>
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<TableRow>
							<TableCell colSpan={9}>Loading...</TableCell>
						</TableRow>
					) : rows.length === 0 ? (
						<TableRow>
							<TableCell colSpan={9} className="text-muted-foreground">
								Nothing stocked in this branch yet.
							</TableCell>
						</TableRow>
					) : (
						rows.map((row) => {
							const cover = row.days_cover === null ? null : Number(row.days_cover);
							const point = Number(row.reorder_point);

							// Highlighted when it is low by the same rule Stock Levels
							// uses — your own reorder point — so the two screens cannot
							// disagree about the same product. Before a reorder point is
							// set, fall back to "under a week left" as a hint, since
							// otherwise a product running out would look calm.
							const low =
								point > 0
									? Number(row.quantity_on_hand) <= point
									: cover !== null && cover < 7;

							return (
								<TableRow key={row.product_id}>
									<TableCell>
										<p className="text-sm">{row.product_name}</p>
										<p className="text-muted-foreground text-xs">
											{row.base_unit}
										</p>
									</TableCell>
									<TableCell className="text-right tabular-nums">
										{num(row.net_sold_base)}
									</TableCell>
									<TableCell className="text-right tabular-nums">
										{rate(row.avg_daily)}
									</TableCell>
									<TableCell className="text-right tabular-nums">
										{num(row.quantity_on_hand)}
									</TableCell>
									<TableCell className="text-right tabular-nums">
										{cover === null ? (
											<span className="text-muted-foreground text-xs">
												not selling
											</span>
										) : (
											<Badge variant={low ? "default" : "outline"}>
												{num(row.days_cover)}d
											</Badge>
										)}
									</TableCell>
									<TableCell className="text-right">
										{row.suggested_quantity > 0 ? (
											<>
												{/* Both units: you order boxes, the ledger counts
												    sachets. */}
												<p className="font-semibold tabular-nums">
													{row.suggested_quantity}{" "}
													{row.purchase_unit?.abbreviation ?? ""}
												</p>
												<p className="text-muted-foreground text-xs tabular-nums">
													{num(row.suggested_base)} {row.base_unit}
												</p>
											</>
										) : (
											<span className="text-muted-foreground text-sm">—</span>
										)}
									</TableCell>
									<TableCell className="text-right">
										<Can permission="inventory.adjust">
											<MoneyInput
												scale={3}
												className="w-24 text-right"
												value={pointFor(row)}
												onValueChange={(value) =>
													setEdits((current) => ({
														...current,
														[row.product_id]: String(value),
													}))
												}
											/>
										</Can>
										{/* Only while there is an unsaved change — otherwise it
										    just repeats the box above it. */}
										{pointFor(row) !== row.reorder_point ? (
											<p className="text-muted-foreground mt-1 text-xs tabular-nums">
												saved: {num(row.reorder_point)}
											</p>
										) : null}
									</TableCell>
									<TableCell>
										<Can permission="inventory.adjust">
											<Button
												variant="ghost"
												size="icon"
												disabled={save.isPending}
												onClick={() => saveOne(row)}
											>
												<Save />
											</Button>
										</Can>
									</TableCell>
								</TableRow>
							);
						})
					)}
				</TableBody>
			</Table>
		</div>
	);
}
