"use client";

import Link from "next/link";
import { use, useState } from "react";
import {
	AlertTriangleIcon,
	HandCoinsIcon,
	PrinterIcon,
	ScissorsIcon,
} from "lucide-react";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Can from "@/components/can";

import { useStatement } from "@/hooks/use-credit";
import { peso } from "@/lib/money";
import { cn } from "@/lib/utils";
import { CreditTransactionResponse } from "@/types";

import CollectPaymentDialog from "../collect-payment-dialog";
import WriteOffDialog from "../writeoff-dialog";

const TYPE_LABELS: Record<string, string> = {
	charge: "Charge",
	payment: "Payment",
	adjustment: "Adjustment",
	writeoff: "Write-off",
};

/** The five ageing buckets, in the order a collector reads them. */
const BUCKETS = [
	{ key: "current", label: "Current" },
	{ key: "days_1_7", label: "1–7 days" },
	{ key: "days_8_30", label: "8–30 days" },
	{ key: "days_31_60", label: "31–60 days" },
	{ key: "days_over_60", label: "60+ days" },
] as const;

function amountFor(transaction: CreditTransactionResponse): string {
	// Charges add to what is owed; everything else settles it.
	const sign = transaction.type === "charge" ? "+" : "−";

	return `${sign}${peso(transaction.amount)}`;
}

export default function CustomerStatementPage({
	params,
	searchParams,
}: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ store_id?: string }>;
}) {
	const { id } = use(params);
	const { store_id: storeId } = use(searchParams);
	const selectedStoreId = Number(storeId) || undefined;
	const { data, isLoading } = useStatement(Number(id), selectedStoreId);

	const [collectOpen, setCollectOpen] = useState(false);
	const [writeOffOpen, setWriteOffOpen] = useState(false);

	if (isLoading || !data) {
		return (
			<div className="p-6 pt-0">
				<p className="text-muted-foreground text-sm">Loading statement…</p>
			</div>
		);
	}

	const { customer, aging, overdue, transactions } = data.data;
	const balance = Number(customer.current_balance);

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div>
					<h1 className="text-2xl">
						{customer.nickname ?? customer.name}
						{customer.is_blocked ? (
							<Badge variant="destructive" className="ml-3 align-middle">
								Blocked
							</Badge>
						) : null}
					</h1>
					<Breadcrumb className="mt-1">
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink render={<Link href="/customers" />}>
									Customers
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>Statement</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>

				<div className="flex flex-wrap gap-2 print:hidden">
					{/* Browser print is enough for a statement a suki takes home. */}
					<Button variant="outline" onClick={() => window.print()}>
						<PrinterIcon /> Print
					</Button>
					<Can permission="credit.collect">
						<Button onClick={() => setCollectOpen(true)}>
							<HandCoinsIcon /> Record payment
						</Button>
					</Can>
					<Can permission="credit.writeoff">
						<Button variant="outline" onClick={() => setWriteOffOpen(true)}>
							<ScissorsIcon /> Write off
						</Button>
					</Can>
				</div>
			</div>

			<div className="grid gap-4 lg:grid-cols-[320px_1fr]">
				{/* --- balance and aging --- */}
				<div className="space-y-4">
					<Card>
						<CardContent className="pt-6">
							<p className="text-muted-foreground text-sm">Total owed</p>
							<p
								className={cn(
									"text-3xl font-semibold tabular-nums",
									balance > 0 && "text-destructive",
									balance < 0 && "text-emerald-600",
								)}
							>
								{peso(balance)}
							</p>
							{balance < 0 ? (
								<p className="text-muted-foreground mt-1 text-xs">
									Overpaid — they are in credit.
								</p>
							) : null}

							<Separator className="my-4" />

							<div className="space-y-1 text-sm">
								{customer.phone ? (
									<div className="flex justify-between">
										<span className="text-muted-foreground">Phone</span>
										<span>{customer.phone}</span>
									</div>
								) : null}
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<p className="text-muted-foreground mb-3 text-sm">
								Ageing
							</p>
							<div className="space-y-2">
								{BUCKETS.map((bucket) => {
									const value = Number(aging[bucket.key]);

									return (
										<div
											key={bucket.key}
											className="flex items-center justify-between text-sm"
										>
											<span
												className={cn(
													value > 0 && bucket.key === "days_over_60"
														? "text-destructive"
														: "text-muted-foreground",
												)}
											>
												{bucket.label}
											</span>
											<span className="tabular-nums">{peso(value)}</span>
										</div>
									);
								})}
							</div>
						</CardContent>
					</Card>

					{overdue.length > 0 ? (
						<Card className="border-destructive/40">
							<CardContent className="pt-6">
								<p className="text-destructive flex items-center gap-2 text-sm">
									<AlertTriangleIcon className="size-4" />
									{overdue.length} past due
								</p>
								<div className="mt-2 space-y-1">
									{overdue.map((row) => (
										<div
											key={row.id}
											className="flex justify-between text-sm"
										>
											<span className="text-muted-foreground">
												{row.due_date}
											</span>
											<span className="tabular-nums">
												{peso(row.outstanding)}
											</span>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					) : null}
				</div>

				{/* --- the ledger --- */}
				<Card>
					<CardContent className="pt-6">
						<p className="text-muted-foreground mb-3 text-sm">
							Ledger
						</p>

						{transactions.length === 0 ? (
							<p className="text-muted-foreground text-sm">
								Nothing recorded yet.
							</p>
						) : (
							<div className="overflow-x-auto">
								<table className="w-full min-w-[34rem] border-collapse text-left text-sm">
									<thead>
										<tr className="border-border border-b">
											<th className="text-muted-foreground py-2 font-normal">
												Date
											</th>
											<th className="text-muted-foreground py-2 font-normal">
												Type
											</th>
											<th className="text-muted-foreground py-2 font-normal">
												Details
											</th>
											<th className="text-muted-foreground py-2 text-right font-normal">
												Amount
											</th>
											<th className="text-muted-foreground py-2 text-right font-normal">
												Balance
											</th>
										</tr>
									</thead>
									<tbody>
										{transactions.map((row) => (
											<tr
												key={row.id}
												className="border-border/60 border-b last:border-b-0"
											>
												<td className="py-2.5 whitespace-nowrap">
													{row.occurred_at}
												</td>
												<td className="py-2.5">
													<Badge
														variant={
															row.type === "charge" ? "outline" : "secondary"
														}
													>
														{TYPE_LABELS[row.type] ?? row.type}
													</Badge>
												</td>
												<td className="text-muted-foreground py-2.5">
													{row.note ?? "—"}
													{/* Still-owing charges are what the aging counts. */}
													{row.type === "charge" &&
													Number(row.outstanding) > 0 ? (
														<span className="ml-2 text-xs">
															({peso(row.outstanding)} left)
														</span>
													) : null}
													{row.is_overdue ? (
														<span className="text-destructive ml-2 text-xs">
															overdue
														</span>
													) : null}
												</td>
												<td
													className={cn(
														"py-2.5 text-right tabular-nums",
														row.type === "charge"
															? "text-destructive"
															: "text-emerald-600",
													)}
												>
													{amountFor(row)}
												</td>
												<td className="py-2.5 text-right tabular-nums">
													{peso(row.balance_after)}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			<CollectPaymentDialog
				customer={customer}
				open={collectOpen}
				onOpenChange={setCollectOpen}
			/>
			<WriteOffDialog
				customer={customer}
				open={writeOffOpen}
				onOpenChange={setWriteOffOpen}
			/>
		</div>
	);
}
