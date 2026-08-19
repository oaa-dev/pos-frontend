import api from "@/lib/axios";
import { ApiResponse } from "@/types";

/**
 * Declared here rather than types/api.ts while that file is held by another
 * session; move across once it settles.
 */
export type BranchSalesRow = {
	branch_id: number;
	branch_name: string;
	sale_count: number;
	net_sales: string;
	gross_profit: string;
};

export type TopProductRow = {
	product_id: number;
	product_name: string;
	quantity_base: string;
	sales: string;
	gross_profit: string;
};

export type LowStockRow = {
	product_name: string;
	branch_name: string;
	quantity_on_hand: string;
	reorder_point: string;
};

export type ExpiringRow = {
	product_name: string;
	branch_name: string;
	expiry_date: string;
	quantity_remaining: string;
};

export type DebtorRow = {
	id: number;
	name: string;
	balance: string;
};

export type DashboardOverview = {
	days: number;
	from: string;
	to: string;
	sales_today: {
		branches: BranchSalesRow[];
		total_sales: string;
		total_profit: string;
		total_count: number;
	};
	top_products: {
		by_quantity: TopProductRow[];
		by_profit: TopProductRow[];
	};
	attention: {
		low_stock: { count: number; items: LowStockRow[] };
		expiring: { count: number; items: ExpiringRow[] };
	};
	utang: {
		total: string;
		customer_count: number;
		customers: DebtorRow[];
	};
};

export const dashboardService = {
	overview: async (days: number): Promise<ApiResponse<DashboardOverview>> => {
		const response = await api.get<ApiResponse<DashboardOverview>>(
			"/dashboard/overview",
			{ params: { days } },
		);

		return response.data;
	},
};
