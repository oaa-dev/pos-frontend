"use client";

import Can from "@/components/can";
import { PosDailyReportView } from "@/components/reports/pos-daily-report";
import { StockTransferReportView } from "@/components/reports/stock-transfer-report";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBranchOptions } from "@/hooks/use-branch";
import { useCustomerSearch } from "@/hooks/use-customer";
import { useDailyProfitReport, useDailySalesReport, usePosDailyReport, useProductSalesReport, useZRead } from "@/hooks/use-phase-six";
import { useProductOptions } from "@/hooks/use-product";
import { peso } from "@/lib/money";
import { ProductSalesRow, ReportFilters } from "@/services/phase-six-service";
import { CalendarDays, FileCheck2, Filter, PackageSearch, RotateCcw, Store, UserRound } from "lucide-react";
import { useMemo, useState } from "react";

const today = new Date().toISOString().slice(0, 10);
const monthStart = today.slice(0, 8) + "01";

function formatDateInput(date: Date) {
	return date.toISOString().slice(0, 10);
}

function daysAgo(days: number) {
	const date = new Date();
	date.setDate(date.getDate() - days);
	return formatDateInput(date);
}

function Metric({ label, value }: { label: string; value: string | number }) {
	return <Card><CardHeader className="pb-2"><CardTitle className="text-muted-foreground text-sm font-medium">{label}</CardTitle></CardHeader><CardContent className="text-2xl font-semibold tabular-nums">{value}</CardContent></Card>;
}

function Payments({ payments }: { payments: Record<string, string> }) {
	return <span>{Object.entries(payments).map(([method, amount]) => `${method.replaceAll("_", " ")}: ${peso(amount)}`).join(", ") || "--"}</span>;
}

function EmptyRow({ columns, text }: { columns: number; text: string }) {
	return <TableRow><TableCell colSpan={columns} className="h-24 text-center text-muted-foreground">{text}</TableCell></TableRow>;
}

function ProductTable({ rows }: { rows: ProductSalesRow[] }) {
	return <Table><TableHeader><TableRow><TableHead>Product</TableHead><TableHead className="text-right">Sold</TableHead><TableHead className="text-right">Returned</TableHead><TableHead className="text-right">Net qty</TableHead><TableHead className="text-right">Gross sales</TableHead><TableHead className="text-right">Returns</TableHead><TableHead className="text-right">Net sales</TableHead><TableHead className="text-right">Cost</TableHead><TableHead className="text-right">Profit</TableHead><TableHead className="text-right">Margin</TableHead></TableRow></TableHeader><TableBody>{rows.map((row) => <TableRow key={row.product_id}><TableCell className="font-medium">{row.product_name}</TableCell><TableCell className="text-right tabular-nums">{row.quantity_base}</TableCell><TableCell className="text-right tabular-nums">{row.returned_quantity_base}</TableCell><TableCell className="text-right tabular-nums">{row.net_quantity_base}</TableCell><TableCell className="text-right tabular-nums">{peso(row.sales)}</TableCell><TableCell className="text-right tabular-nums">{peso(row.returns)}</TableCell><TableCell className="text-right tabular-nums">{peso(row.net_sales)}</TableCell><TableCell className="text-right tabular-nums">{peso(row.cost)}</TableCell><TableCell className="text-right tabular-nums">{peso(row.gross_profit)}</TableCell><TableCell className="text-right tabular-nums">{row.margin_percent}%</TableCell></TableRow>)}{rows.length === 0 ? <EmptyRow columns={10} text="No product sales match these filters." /> : null}</TableBody></Table>;
}

export default function ReportsPage() {
	const { data: branches } = useBranchOptions();
	const { data: productOptions } = useProductOptions();
	const { data: customerOptions } = useCustomerSearch();
	const [tab, setTab] = useState("pos");
	const [posDate, setPosDate] = useState(today);
	const [selectedBranch, setSelectedBranch] = useState("");
	const [from, setFrom] = useState(monthStart);
	const [to, setTo] = useState(today);
	const [product, setProduct] = useState("all");
	const [customer, setCustomer] = useState("all");
	const branchId = selectedBranch ? Number(selectedBranch) : branches?.data[0]?.id;
	const posDaily = usePosDailyReport(branchId, posDate);
	const filters = useMemo<ReportFilters>(() => ({
		from,
		to,
		product_id: product === "all" ? undefined : Number(product),
		customer_id: customer === "all" ? undefined : Number(customer),
	}), [from, to, product, customer]);
	const profitFilters = useMemo<ReportFilters>(() => ({ from, to }), [from, to]);
	const sales = useDailySalesReport(branchId, filters).data?.data;
	const profit = useDailyProfitReport(branchId, profitFilters).data?.data;
	const products = useProductSalesReport(branchId, filters).data?.data.products ?? [];
	const zRead = useZRead();

	const resetFilters = () => {
		setPosDate(today); setFrom(monthStart); setTo(today); setProduct("all"); setCustomer("all");
	};
	const setDatePreset = (preset: "today" | "week" | "month") => {
		setFrom(preset === "today" ? today : preset === "week" ? daysAgo(6) : monthStart);
		setTo(today);
	};

	return <div className="flex flex-1 flex-col gap-6 p-6 pt-0">
		<div><h1 className="text-2xl">Reports</h1><p className="text-muted-foreground">Operational closeout and branch performance reports.</p></div>
		<Card className="overflow-hidden border-primary/15 shadow-sm">
			<CardHeader className="border-b bg-gradient-to-r from-primary/10 via-primary/5 to-transparent pb-5">
				<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
					<div className="flex items-start gap-3">
						<div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Filter className="size-5" /></div>
						<div><CardTitle className="text-base">Report filters</CardTitle><p className="mt-1 text-sm text-muted-foreground">Narrow the report by branch, date, and sales dimensions.</p></div>
					</div>
					<div className="flex flex-wrap gap-2">
						{tab === "pos" ? <Button size="sm" variant={posDate === today ? "default" : "outline"} onClick={() => setPosDate(today)}>Today</Button> : <>
							<Button size="sm" variant={from === today && to === today ? "default" : "outline"} onClick={() => setDatePreset("today")}>Today</Button>
							<Button size="sm" variant={from === daysAgo(6) && to === today ? "default" : "outline"} onClick={() => setDatePreset("week")}>Last 7 days</Button>
							<Button size="sm" variant={from === monthStart && to === today ? "default" : "outline"} onClick={() => setDatePreset("month")}>This month</Button>
						</>}
					</div>
				</div>
			</CardHeader>
			<CardContent className="space-y-5 pt-5">
				<div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
					<div className="grid gap-2"><Label className="flex items-center gap-2"><Store className="size-4 text-muted-foreground" /> Branch</Label><Select value={branchId ? String(branchId) : ""} onValueChange={(value) => setSelectedBranch(value ?? "")}><SelectTrigger className="w-full"><SelectValue placeholder="Select branch" /></SelectTrigger><SelectContent>{branches?.data.map((branch) => <SelectItem key={branch.id} value={String(branch.id)}>{branch.name}</SelectItem>)}</SelectContent></Select></div>
					{tab === "pos" ? <div className="grid gap-2"><Label className="flex items-center gap-2" htmlFor="pos-report-date"><CalendarDays className="size-4 text-muted-foreground" /> Business date</Label><Input id="pos-report-date" type="date" value={posDate} onChange={(event) => setPosDate(event.target.value)} /></div> : <div className="grid gap-2"><Label className="flex items-center gap-2" htmlFor="report-from"><CalendarDays className="size-4 text-muted-foreground" /> Date range</Label><div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2"><Input id="report-from" aria-label="Report start date" type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} /><span className="text-xs text-muted-foreground">to</span><Input id="report-to" aria-label="Report end date" type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} /></div></div>}
					{tab === "sales" || tab === "products" ? <><div className="grid gap-2"><Label className="flex items-center gap-2"><PackageSearch className="size-4 text-muted-foreground" /> Product</Label><Select value={product} onValueChange={(value) => setProduct(value ?? "all")}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All products</SelectItem>{productOptions?.data.map((item) => <SelectItem key={item.id} value={String(item.id)}>{item.name}</SelectItem>)}</SelectContent></Select></div><div className="grid gap-2"><Label className="flex items-center gap-2"><UserRound className="size-4 text-muted-foreground" /> Customer</Label><Select value={customer} onValueChange={(value) => setCustomer(value ?? "all")}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All customers</SelectItem>{customerOptions?.data.map((item) => <SelectItem key={item.id} value={String(item.id)}>{item.nickname ? item.nickname + " (" + item.name + ")" : item.name}</SelectItem>)}</SelectContent></Select></div></> : null}
				</div>
				<Separator />
				<div className="flex flex-wrap justify-end gap-2"><Button variant="ghost" onClick={resetFilters}><RotateCcw /> Reset</Button>{tab === "pos" ? <Can permission="reports.view"><Button disabled={!branchId || zRead.isPending} onClick={() => branchId && zRead.mutate({ branchId, date: posDate })}><FileCheck2 />{zRead.isPending ? "Creating..." : <>Run Z-reading for {posDate}</>}</Button></Can> : null}</div>
			</CardContent>
		</Card>
		<Tabs value={tab} onValueChange={(value) => setTab(value)}><TabsList><TabsTrigger value="pos">POS Daily</TabsTrigger><TabsTrigger value="sales">Sales Summary</TabsTrigger><TabsTrigger value="profit">Daily Profit</TabsTrigger><TabsTrigger value="products">Product Sales</TabsTrigger><TabsTrigger value="transfers">Stock Transfer</TabsTrigger></TabsList>
			<TabsContent value="pos"><PosDailyReportView report={posDaily.data?.data} isLoading={posDaily.isLoading} /></TabsContent>
			<TabsContent value="sales" className="space-y-4"><div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4"><Metric label="Transactions" value={sales?.sale_count ?? 0} /><Metric label="Gross sales" value={peso(sales?.gross_sales)} /><Metric label="Discounts" value={peso(sales?.discount_total)} /><Metric label="Returns" value={peso(sales?.returns_total)} /><Metric label="Net sales" value={peso(sales?.net_sales)} /><Metric label="Average sale" value={peso(sales?.average_sale)} />{Object.entries(sales?.payments ?? {}).map(([method, amount]) => <Metric key={method} label={`${method.replaceAll("_", " ")} payments`} value={peso(amount)} />)}</div><Card><CardHeader><CardTitle>Sales transactions</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Date/time</TableHead><TableHead>Receipt</TableHead><TableHead>Cashier / customer</TableHead><TableHead>Payments</TableHead><TableHead className="text-right">Gross</TableHead><TableHead className="text-right">Discount</TableHead><TableHead className="text-right">Returns</TableHead><TableHead className="text-right">Net</TableHead></TableRow></TableHeader><TableBody>{sales?.transactions.map((row) => <TableRow key={row.id}><TableCell>{new Date(row.sold_at).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</TableCell><TableCell className="font-medium">{row.sale_number}</TableCell><TableCell>{row.cashier_name ?? "--"}<span className="text-muted-foreground block text-xs">{row.customer_name ?? "Walk-in"}</span></TableCell><TableCell className="text-xs"><Payments payments={row.payments} /></TableCell><TableCell className="text-right">{peso(row.gross_sales)}</TableCell><TableCell className="text-right">{peso(row.discount)}</TableCell><TableCell className="text-right">{peso(row.returns)}</TableCell><TableCell className="text-right font-medium">{peso(row.net_sales)}</TableCell></TableRow>)}{!sales?.transactions.length ? <EmptyRow columns={8} text="No completed sales match these filters." /> : null}</TableBody></Table></CardContent></Card></TabsContent>
			<TabsContent value="profit" className="space-y-4"><div className="grid gap-4 md:grid-cols-3"><Metric label="Net sales" value={peso(profit?.net_sales)} /><Metric label="Cost of goods sold" value={peso(profit?.cost_of_goods_sold)} /><Metric label="Gross profit" value={peso(profit?.gross_profit)} /><Metric label="Operating expenses" value={peso(profit?.operating_expenses)} /><Metric label="Net profit" value={peso(profit?.net_profit)} /></div><Card><CardHeader><CardTitle>Daily profit totals</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Business date</TableHead><TableHead className="text-right">Gross sales</TableHead><TableHead className="text-right">Discounts</TableHead><TableHead className="text-right">Returns</TableHead><TableHead className="text-right">Net sales</TableHead><TableHead className="text-right">COGS</TableHead><TableHead className="text-right">Gross profit</TableHead><TableHead className="text-right">Expenses</TableHead><TableHead className="text-right">Net profit</TableHead></TableRow></TableHeader><TableBody>{profit?.daily.map((row) => <TableRow key={row.business_date}><TableCell className="font-medium">{row.business_date}</TableCell><TableCell className="text-right">{peso(row.gross_sales)}</TableCell><TableCell className="text-right">{peso(row.discount_total)}</TableCell><TableCell className="text-right">{peso(row.returns_total)}</TableCell><TableCell className="text-right">{peso(row.net_sales)}</TableCell><TableCell className="text-right">{peso(row.cost_of_goods_sold)}</TableCell><TableCell className="text-right">{peso(row.gross_profit)}</TableCell><TableCell className="text-right">{peso(row.operating_expenses)}</TableCell><TableCell className="text-right font-semibold">{peso(row.net_profit)}</TableCell></TableRow>)}{!profit?.daily.length ? <EmptyRow columns={9} text="No profit data for this range." /> : null}</TableBody></Table></CardContent></Card></TabsContent>
			<TabsContent value="products"><Card><CardHeader><CardTitle>Product sales details</CardTitle></CardHeader><CardContent><ProductTable rows={products} /></CardContent></Card></TabsContent>
			{/* Reuses the transfer listing rather than a report endpoint of its
			    own: the branch and date-range filters above are already the two
			    questions it answers. */}
			<TabsContent value="transfers"><StockTransferReportView branchId={branchId} from={from} to={to} /></TabsContent>
		</Tabs>
	</div>;
}
