import api from "@/lib/axios";
import { ApiResponse } from "@/types";

export type ReportFilters = {
	from: string;
	to: string;
	product_id?: number;
	customer_id?: number;
};

export type SaleReportRow = {
	id: number;
	sale_number: string;
	sold_at: string;
	cashier_name: string | null;
	customer_name: string | null;
	gross_sales: string;
	discount: string;
	completed_sales: string;
	returns: string;
	net_sales: string;
	payments: Record<string, string>;
};

export type ProductSalesRow = {
	product_id: number;
	product_name: string;
	quantity_base: string;
	returned_quantity_base: string;
	net_quantity_base: string;
	sales: string;
	returns: string;
	net_sales: string;
	discounts: string;
	cost: string;
	gross_profit: string;
	margin_percent: string;
};

export type DailyProfitRow = {
	business_date: string;
	gross_sales: string;
	discount_total: string;
	returns_total: string;
	net_sales: string;
	cost_of_goods_sold: string;
	gross_profit: string;
	operating_expenses: string;
	net_profit: string;
};

export type DailySalesReport = {
	from: string;
	to: string;
	sale_count: number;
	gross_sales: string;
	discount_total: string;
	completed_sales: string;
	returns_total: string;
	net_sales: string;
	average_sale: string;
	payments: Record<string, string>;
	transactions: SaleReportRow[];
};

export type PosDailyReport = {
	date: string;
	first_sale_at: string | null;
	last_sale_at: string | null;
	summary: {
		sale_count: number;
		items_sold: string;
		return_count: number;
		voided_count: number;
		gross_sales: string;
		discount_total: string;
		completed_sales: string;
		returns_total: string;
		voided_total: string;
		net_sales: string;
		average_sale: string;
	};
	payments: Array<{
		method: string;
		amount: string;
		share_percent: string;
	}>;
	cash_reconciliation: {
		session_count: number;
		closed_session_count: number;
		uncounted_session_count: number;
		initial_cash: string;
		expected_cash: string | null;
		counted_cash: string | null;
		variance: string | null;
	};
	drawer_sessions: Array<{
		id: number;
		cashier_name: string;
		opened_at: string;
		closed_at: string | null;
		status: "open" | "closed";
		initial_cash: string;
		expected_cash: string | null;
		counted_cash: string | null;
		variance: string | null;
	}>;
	cashiers: Array<{
		user_id: number;
		cashier_name: string;
		sale_count: number;
		gross_sales: string;
		discount_total: string;
		completed_sales: string;
	}>;
	transactions: SaleReportRow[];
};

export type DailyProfitReport = {
	from: string;
	to: string;
	net_sales: string;
	cost_of_goods_sold: string;
	gross_profit: string;
	operating_expenses: string;
	net_profit: string;
	daily: DailyProfitRow[];
};

export type ProductSalesReport = {
	from: string;
	to: string;
	products: ProductSalesRow[];
};

export const phaseSixService = {
	returns: () => api.get("/sale-returns").then((response) => response.data),
	createReturn: (saleId: number, data: unknown) =>
		api.post(`/sale/${saleId}/return`, data).then((response) => response.data),
	posDaily: (branchId: number, date: string) =>
		api.get<ApiResponse<PosDailyReport>>("/reports/branch/" + branchId + "/pos-daily", { params: { date } }).then((response) => response.data),
	dailySales: (branchId: number, filters: ReportFilters) =>
		api.get<ApiResponse<DailySalesReport>>(`/reports/branch/${branchId}/daily`, { params: filters }).then((response) => response.data),
	dailyProfit: (branchId: number, filters: ReportFilters) =>
		api.get<ApiResponse<DailyProfitReport>>(`/reports/branch/${branchId}/daily-profit`, { params: { from: filters.from, to: filters.to } }).then((response) => response.data),
	productSales: (branchId: number, filters: ReportFilters) =>
		api.get<ApiResponse<ProductSalesReport>>(`/reports/branch/${branchId}/product-sales`, { params: filters }).then((response) => response.data),
	zRead: (branchId: number, date: string) =>
		api.post(`/reports/branch/${branchId}/z-read`, { from: date, to: date }).then((response) => response.data),
};
