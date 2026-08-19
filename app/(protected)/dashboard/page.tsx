"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardOverview } from "@/hooks/use-dashboard";
import { apiErrorMessage } from "@/lib/api-error";
import { peso } from "@/lib/money";
import {
	CalendarClock,
	HandCoins,
	PackageSearch,
	TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

/** Trims trailing zeros so 24.000 reads as 24. */
function qty(value: string): string {
	return String(Number(value));
}

function Metric({
	label,
	value,
	hint,
}: {
	label: string;
	value: string;
	hint?: string;
}) {
	return (
		<Card>
			<CardHeader className="pb-2">
				<CardDescription>{label}</CardDescription>
				<CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
			</CardHeader>
			{hint ? (
				<CardContent className="text-muted-foreground pt-0 text-xs">
					{hint}
				</CardContent>
			) : null}
		</Card>
	);
}

/**
 * The screen an owner opens first.
 *
 * Answers "is anything wrong, and where do I act today?" rather than
 * restating what the reports already own — four of its five sections are
 * things to do, and only one is a number to read.
 */
export default function DashboardPage() {
	const [days, setDays] = useState("30");
	const { data, isLoading, isError, error } = useDashboardOverview(Number(days));

	const overview = data?.data;
	const today = overview?.sales_today;
	const attention = overview?.attention;

	if (isLoading) {
		return (
			<div className="text-muted-foreground p-6 pt-0 text-sm">Loading...</div>
		);
	}

	// Said out loud rather than rendered as zeros. A failed load that shows
	// P0.00 and empty lists reads as "you sold nothing today", which is a
	// worse lie than an error message.
	if (isError) {
		return (
			<div className="p-6 pt-0">
				<Card>
					<CardHeader>
						<CardTitle className="text-base">Overview unavailable</CardTitle>
						<CardDescription>
							{apiErrorMessage(error, "The overview could not be loaded.")}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Button variant="outline" nativeButton={false} render={<Link href="/pos" />}>
							Go to the till
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="flex flex-1 flex-col gap-6 p-6 pt-0">
			<div className="flex flex-wrap items-end justify-between gap-2">
				<div>
					<h1 className="text-2xl">Overview</h1>
					<p className="text-muted-foreground text-sm">
						Today&apos;s trading, and anything that needs you.
					</p>
				</div>

				{/* Drives the movement figures only — today's takings are today's. */}
				<Tabs value={days} onValueChange={(value) => setDays(value ?? "30")}>
					<TabsList>
						<TabsTrigger value="7">7 days</TabsTrigger>
						<TabsTrigger value="30">30 days</TabsTrigger>
						<TabsTrigger value="90">90 days</TabsTrigger>
					</TabsList>
				</Tabs>
			</div>

			{/* --- Today ------------------------------------------------------- */}
			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<Metric
					label="Sales today"
					value={peso(today?.total_sales ?? 0)}
					hint={`${today?.total_count ?? 0} sale${today?.total_count === 1 ? "" : "s"}`}
				/>
				<Metric
					label="Gross profit today"
					value={peso(today?.total_profit ?? 0)}
					hint="Sales less what the goods cost"
				/>
				<Metric
					label="Utang outstanding"
					value={peso(overview?.utang.total ?? 0)}
					hint={`${overview?.utang.customer_count ?? 0} suki owing`}
				/>
				<Metric
					label="Needs attention"
					value={String(
						(attention?.low_stock.count ?? 0) + (attention?.expiring.count ?? 0),
					)}
					hint={`${attention?.low_stock.count ?? 0} low · ${attention?.expiring.count ?? 0} expiring`}
				/>
			</div>

			{/* --- Per branch --------------------------------------------------- */}
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Today by branch</CardTitle>
				</CardHeader>
				<CardContent className="space-y-2">
					{(today?.branches ?? []).length === 0 ? (
						<p className="text-muted-foreground text-sm">No branches to show.</p>
					) : (
						(today?.branches ?? []).map((branch) => (
							<div
								key={branch.branch_id}
								className="flex items-center justify-between gap-4 rounded-md border p-3"
							>
								<div className="min-w-0">
									<p className="truncate text-sm">{branch.branch_name}</p>
									<p className="text-muted-foreground text-xs">
										{branch.sale_count} sale
										{branch.sale_count === 1 ? "" : "s"}
									</p>
								</div>
								<div className="text-right">
									<p className="text-sm tabular-nums">
										{peso(branch.net_sales)}
									</p>
									<p className="text-muted-foreground text-xs tabular-nums">
										{peso(branch.gross_profit)} profit
									</p>
								</div>
							</div>
						))
					)}
				</CardContent>
			</Card>

			{/* --- What moved --------------------------------------------------- */}
			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-base">
							<TrendingUp className="size-4" /> Top movers
						</CardTitle>
						<CardDescription>Most sold over {days} days</CardDescription>
					</CardHeader>
					<CardContent className="space-y-2">
						{(overview?.top_products.by_quantity ?? []).length === 0 ? (
							<p className="text-muted-foreground text-sm">
								Nothing sold in this window.
							</p>
						) : (
							overview?.top_products.by_quantity.map((row) => (
								<div
									key={row.product_id}
									className="flex items-center justify-between gap-4 text-sm"
								>
									<span className="min-w-0 truncate">{row.product_name}</span>
									<span className="tabular-nums">{qty(row.quantity_base)}</span>
								</div>
							))
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-base">
							<HandCoins className="size-4" /> Biggest earners
						</CardTitle>
						{/* The fast mover is usually the thin-margin one, so these two
						    lists rarely agree — and the second is the one that pays. */}
						<CardDescription>Most gross profit over {days} days</CardDescription>
					</CardHeader>
					<CardContent className="space-y-2">
						{(overview?.top_products.by_profit ?? []).length === 0 ? (
							<p className="text-muted-foreground text-sm">
								Nothing sold in this window.
							</p>
						) : (
							overview?.top_products.by_profit.map((row) => (
								<div
									key={row.product_id}
									className="flex items-center justify-between gap-4 text-sm"
								>
									<span className="min-w-0 truncate">{row.product_name}</span>
									<span className="tabular-nums">{peso(row.gross_profit)}</span>
								</div>
							))
						)}
					</CardContent>
				</Card>
			</div>

			{/* --- Needs acting on ---------------------------------------------- */}
			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader className="flex-row items-start justify-between">
						<div>
							<CardTitle className="flex items-center gap-2 text-base">
								<PackageSearch className="size-4" /> Running low
							</CardTitle>
							<CardDescription>
								At or below the reorder point you set
							</CardDescription>
						</div>
						<Button
							variant="outline"
							size="sm"
							nativeButton={false}
							render={<Link href="/inventory" />}
						>
							What to buy
						</Button>
					</CardHeader>
					<CardContent className="space-y-2">
						{(attention?.low_stock.items ?? []).length === 0 ? (
							// Empty here means nothing configured, not nothing wrong.
							<p className="text-muted-foreground text-sm">
								Nothing low. Reorder points are set per product under Inventory →
								What to Buy.
							</p>
						) : (
							attention?.low_stock.items.map((row, index) => (
								<div
									key={`${row.branch_name}:${row.product_name}:${index}`}
									className="flex items-center justify-between gap-4 text-sm"
								>
									<div className="min-w-0">
										<p className="truncate">{row.product_name}</p>
										<p className="text-muted-foreground text-xs">
											{row.branch_name}
										</p>
									</div>
									<Badge variant="default" className="tabular-nums">
										{qty(row.quantity_on_hand)} / {qty(row.reorder_point)}
									</Badge>
								</div>
							))
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-base">
							<CalendarClock className="size-4" /> Expiring soon
						</CardTitle>
						<CardDescription>Within 30 days, still on hand</CardDescription>
					</CardHeader>
					<CardContent className="space-y-2">
						{(attention?.expiring.items ?? []).length === 0 ? (
							<p className="text-muted-foreground text-sm">
								Nothing expiring in the next month.
							</p>
						) : (
							attention?.expiring.items.map((row, index) => (
								<div
									key={`${row.branch_name}:${row.product_name}:${index}`}
									className="flex items-center justify-between gap-4 text-sm"
								>
									<div className="min-w-0">
										<p className="truncate">{row.product_name}</p>
										<p className="text-muted-foreground text-xs">
											{row.branch_name} · {qty(row.quantity_remaining)} left
										</p>
									</div>
									<span className="text-muted-foreground text-xs tabular-nums">
										{row.expiry_date}
									</span>
								</div>
							))
						)}
					</CardContent>
				</Card>
			</div>

			{/* --- Who owes ----------------------------------------------------- */}
			{(overview?.utang.customers ?? []).length > 0 ? (
				<Card>
					<CardHeader className="flex-row items-start justify-between">
						<div>
							<CardTitle className="text-base">Biggest utang</CardTitle>
							<CardDescription>
								{overview?.utang.customer_count} suki owing{" "}
								{peso(overview?.utang.total ?? 0)}
							</CardDescription>
						</div>
						<Button
							variant="outline"
							size="sm"
							nativeButton={false}
							render={<Link href="/customers" />}
						>
							Collect
						</Button>
					</CardHeader>
					<CardContent className="space-y-2">
						{overview?.utang.customers.map((customer) => (
							<div
								key={customer.id}
								className="flex items-center justify-between gap-4 text-sm"
							>
								<span className="min-w-0 truncate">{customer.name}</span>
								<span className="tabular-nums">{peso(customer.balance)}</span>
							</div>
						))}
					</CardContent>
				</Card>
			) : null}
		</div>
	);
}
