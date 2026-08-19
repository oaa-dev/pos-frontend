import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { peso } from "@/lib/money";
import { PosDailyReport } from "@/services/phase-six-service";
import { Ban, CircleDollarSign, ReceiptText, ShoppingBasket, Undo2 } from "lucide-react";
import { ReactNode } from "react";

type Props = {
	report: PosDailyReport | undefined;
	isLoading: boolean;
};

function formatMethod(method: string) {
	return method.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatTime(value: string | null) {
	return value
		? new Date(value).toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })
		: "--";
}

function cashValue(value: string | null) {
	return value === null ? "--" : peso(value);
}

function varianceClass(value: string | null) {
	if (value === null || Number(value) === 0) return "text-muted-foreground";
	return Number(value) < 0 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400";
}

function SummaryCard({ icon, label, value, hint }: { icon: ReactNode; label: string; value: string | number; hint?: string }) {
	return <Card className="overflow-hidden">
		<CardContent className="flex items-start justify-between gap-3 p-5">
			<div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>{hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}</div>
			<div className="rounded-xl bg-primary/10 p-2.5 text-primary">{icon}</div>
		</CardContent>
	</Card>;
}

function EmptyRow({ columns, text }: { columns: number; text: string }) {
	return <TableRow><TableCell colSpan={columns} className="h-24 text-center text-muted-foreground">{text}</TableCell></TableRow>;
}

export function PosDailyReportView({ report, isLoading }: Props) {
	if (isLoading) {
		return <Card><CardContent className="flex h-40 items-center justify-center text-sm text-muted-foreground">Loading POS daily report...</CardContent></Card>;
	}

	if (!report) {
		return <Card><CardContent className="flex h-40 items-center justify-center text-sm text-muted-foreground">Select a branch and business date to view the report.</CardContent></Card>;
	}

	const summary = report.summary;

	return <div className="space-y-4">
		<div className="flex flex-col justify-between gap-2 rounded-xl border bg-muted/20 px-4 py-3 sm:flex-row sm:items-center"><p className="text-sm font-medium">Operating window</p><div className="flex flex-wrap gap-2"><Badge variant="secondary">First sale: {formatTime(report.first_sale_at)}</Badge><Badge variant="secondary">Last sale: {formatTime(report.last_sale_at)}</Badge></div></div>

		<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
			<SummaryCard icon={<ReceiptText className="size-5" />} label="Transactions" value={summary.sale_count} hint={`${summary.return_count} return(s)`} />
			<SummaryCard icon={<ShoppingBasket className="size-5" />} label="Items sold" value={summary.items_sold} hint={`Average sale ${peso(summary.average_sale)}`} />
			<SummaryCard icon={<CircleDollarSign className="size-5" />} label="Gross sales" value={peso(summary.gross_sales)} hint={`Discounts ${peso(summary.discount_total)}`} />
			<SummaryCard icon={<Undo2 className="size-5" />} label="Returns" value={peso(summary.returns_total)} hint={`${summary.return_count} processed`} />
			<SummaryCard icon={<CircleDollarSign className="size-5" />} label="Net sales" value={peso(summary.net_sales)} hint={"Collected " + peso(summary.completed_sales)} />
			<SummaryCard icon={<Ban className="size-5" />} label="Voided sales" value={summary.voided_count} hint={peso(summary.voided_total)} />
		</div>

		<Card className="overflow-hidden">
			<CardHeader className="border-b bg-muted/30">
				<div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><CardTitle className="text-base">Cash drawer reconciliation</CardTitle><p className="mt-1 text-sm text-muted-foreground">Initial cash compared with the amount counted when each shift closed.</p></div><Badge variant={report.cash_reconciliation.uncounted_session_count > 0 ? "outline" : "secondary"}>{report.cash_reconciliation.uncounted_session_count > 0 ? report.cash_reconciliation.uncounted_session_count + " drawer(s) awaiting count" : "All drawers counted"}</Badge></div>
			</CardHeader>
			<CardContent className="space-y-5 pt-5">
				<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
					<div className="rounded-xl border bg-muted/20 p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Initial cash</p><p className="mt-2 text-xl font-semibold tabular-nums">{peso(report.cash_reconciliation.initial_cash)}</p></div>
					<div className="rounded-xl border bg-muted/20 p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Expected cash</p><p className="mt-2 text-xl font-semibold tabular-nums">{cashValue(report.cash_reconciliation.expected_cash)}</p></div>
					<div className="rounded-xl border border-primary/20 bg-primary/5 p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Counted cash</p><p className="mt-2 text-xl font-semibold tabular-nums">{cashValue(report.cash_reconciliation.counted_cash)}</p></div>
					<div className="rounded-xl border bg-muted/20 p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Over / short</p><p className={"mt-2 text-xl font-semibold tabular-nums " + varianceClass(report.cash_reconciliation.variance)}>{cashValue(report.cash_reconciliation.variance)}</p></div>
				</div>
				<div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Drawer / cashier</TableHead><TableHead>Shift time</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Initial</TableHead><TableHead className="text-right">Expected</TableHead><TableHead className="text-right">Counted</TableHead><TableHead className="text-right">Over / short</TableHead></TableRow></TableHeader><TableBody>{report.drawer_sessions.map((session) => <TableRow key={session.id}><TableCell className="font-medium">Drawer #{session.id}<span className="block text-xs font-normal text-muted-foreground">{session.cashier_name}</span></TableCell><TableCell>{formatTime(session.opened_at)} - {formatTime(session.closed_at)}</TableCell><TableCell><Badge variant={session.status === "closed" ? "secondary" : "outline"}>{session.status === "closed" ? "Closed" : "Open - count pending"}</Badge></TableCell><TableCell className="text-right tabular-nums">{peso(session.initial_cash)}</TableCell><TableCell className="text-right tabular-nums">{cashValue(session.expected_cash)}</TableCell><TableCell className="text-right font-medium tabular-nums">{cashValue(session.counted_cash)}</TableCell><TableCell className={"text-right font-medium tabular-nums " + varianceClass(session.variance)}>{cashValue(session.variance)}</TableCell></TableRow>)}{report.drawer_sessions.length === 0 ? <EmptyRow columns={7} text="No cash drawer session found for this business date." /> : null}</TableBody></Table></div>
			</CardContent>
		</Card>

		<div className="grid gap-4 xl:grid-cols-2">
			<Card><CardHeader><CardTitle className="text-base">Payment breakdown</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Payment method</TableHead><TableHead className="text-right">Share</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader><TableBody>{report.payments.map((payment) => <TableRow key={payment.method}><TableCell className="font-medium">{formatMethod(payment.method)}</TableCell><TableCell className="text-right tabular-nums">{payment.share_percent}%</TableCell><TableCell className="text-right font-medium tabular-nums">{peso(payment.amount)}</TableCell></TableRow>)}{report.payments.length === 0 ? <EmptyRow columns={3} text="No payments recorded for this date." /> : null}</TableBody></Table></CardContent></Card>
			<Card><CardHeader><CardTitle className="text-base">Cashier performance</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Cashier</TableHead><TableHead className="text-right">Sales</TableHead><TableHead className="text-right">Discounts</TableHead><TableHead className="text-right">Collected</TableHead></TableRow></TableHeader><TableBody>{report.cashiers.map((cashier) => <TableRow key={cashier.user_id}><TableCell className="font-medium">{cashier.cashier_name}<span className="block text-xs font-normal text-muted-foreground">{cashier.sale_count} transaction(s)</span></TableCell><TableCell className="text-right tabular-nums">{peso(cashier.gross_sales)}</TableCell><TableCell className="text-right tabular-nums">{peso(cashier.discount_total)}</TableCell><TableCell className="text-right font-medium tabular-nums">{peso(cashier.completed_sales)}</TableCell></TableRow>)}{report.cashiers.length === 0 ? <EmptyRow columns={4} text="No cashier activity for this date." /> : null}</TableBody></Table></CardContent></Card>
		</div>

		<Card><CardHeader><CardTitle className="text-base">Receipt details</CardTitle></CardHeader><CardContent className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Receipt</TableHead><TableHead>Cashier / customer</TableHead><TableHead>Payments</TableHead><TableHead className="text-right">Gross</TableHead><TableHead className="text-right">Discount</TableHead><TableHead className="text-right">Returns</TableHead><TableHead className="text-right">Net</TableHead></TableRow></TableHeader><TableBody>{report.transactions.map((sale) => <TableRow key={sale.id}><TableCell>{formatTime(sale.sold_at)}</TableCell><TableCell className="font-medium">{sale.sale_number}</TableCell><TableCell>{sale.cashier_name ?? "--"}<span className="block text-xs text-muted-foreground">{sale.customer_name ?? "Walk-in"}</span></TableCell><TableCell className="text-xs">{Object.entries(sale.payments).map(([method, amount]) => `${formatMethod(method)}: ${peso(amount)}`).join(", ") || "--"}</TableCell><TableCell className="text-right tabular-nums">{peso(sale.gross_sales)}</TableCell><TableCell className="text-right tabular-nums">{peso(sale.discount)}</TableCell><TableCell className="text-right tabular-nums">{peso(sale.returns)}</TableCell><TableCell className="text-right font-semibold tabular-nums">{peso(sale.net_sales)}</TableCell></TableRow>)}{report.transactions.length === 0 ? <EmptyRow columns={8} text="No completed POS transactions for this date." /> : null}</TableBody></Table></CardContent></Card>
	</div>;
}
