import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
	CustomerResponse,
	ProductResponse,
	ProductUnitResponse,
	SaleDiscountType,
} from "@/types";

export type CartLine = {
	/** Stable per line so the same product in two units stays two rows. */
	key: string;
	productId: number;
	productUnitId: number;
	productName: string;
	unitName: string;
	unitPrice: number;
	quantity: number;
	lineDiscount: number;
	/**
	 * @deprecated Per-product eligibility was dropped on 2026-08-06 and nothing
	 * reads this any more. Kept only so the suspended-sale payload still
	 * round-trips; remove once that code settles.
	 */
	discountEligible: boolean;
	conversionFactor: number;
};

export type CartDiscount = {
	type: SaleDiscountType;
	percentage?: number;
	amount?: number;
	idNumber?: string;
	customerName?: string;
	reason?: string;
};

type CartState = {
	/**
	 * The idempotency key, generated once when the cart is first touched and
	 * held until the sale completes. It must survive re-renders and retries —
	 * regenerating it per submit would defeat the whole mechanism and let a
	 * timed-out request charge a suki twice.
	 */
	uuid: string | null;
	branchId: number | null;
	lines: CartLine[];
	customer: CustomerResponse | null;
	discount: CartDiscount | null;

	setBranch: (branchId: number) => void;
	addLine: (product: ProductResponse, unit: ProductUnitResponse, quantity?: number) => void;
	setQuantity: (key: string, quantity: number) => void;
	setLineDiscount: (key: string, amount: number) => void;
	removeLine: (key: string) => void;
	setCustomer: (customer: CustomerResponse | null) => void;
	setDiscount: (discount: CartDiscount | null) => void;
	replaceLines: (lines: CartLine[]) => void;
	restoreParkedCart: (cart: {
		uuid?: string | null;
		branchId: number;
		lines: CartLine[];
		customer?: CustomerResponse | null;
		discount?: CartDiscount | null;
	}) => void;
	clear: () => void;

	subtotal: () => number;
	discountTotal: () => number;
	total: () => number;
	itemCount: () => number;
};

function newUuid(): string {
	return crypto.randomUUID();
}

function lineKey(productId: number, productUnitId: number): string {
	return `${productId}:${productUnitId}`;
}

export const useCartStore = create<CartState>()(
	persist(
		(set, get) => ({
			uuid: null,
			branchId: null,
			lines: [],
			customer: null,
			discount: null,

			setBranch: (branchId) => set({ branchId }),

			addLine: (product, unit, quantity = 1) => {
				const key = lineKey(product.id, unit.id);
				const existing = get().lines.find((line) => line.key === key);

				if (existing) {
					// Scanning the same item twice bumps the quantity rather than
					// stacking duplicate rows.
					set({
						lines: get().lines.map((line) =>
							line.key === key
								? { ...line, quantity: line.quantity + quantity }
								: line,
						),
					});

					return;
				}

				set({
					uuid: get().uuid ?? newUuid(),
					lines: [
						...get().lines,
						{
							key,
							productId: product.id,
							productUnitId: unit.id,
							productName: product.name,
							unitName: unit.unit?.name ?? "",
							unitPrice: Number(unit.selling_price),
							quantity,
							lineDiscount: 0,
							// Inert: per-product eligibility was dropped on 2026-08-06 and
							// nothing reads this. Kept only so a parked cart still
							// round-trips through code landing elsewhere.
							discountEligible: false,
							conversionFactor: Number(unit.conversion_factor),
						},
					],
				});
			},

			setQuantity: (key, quantity) =>
				set({
					lines:
						quantity <= 0
							? get().lines.filter((line) => line.key !== key)
							: get().lines.map((line) =>
									line.key === key ? { ...line, quantity } : line,
								),
				}),

			setLineDiscount: (key, amount) =>
				set({
					lines: get().lines.map((line) =>
						line.key === key ? { ...line, lineDiscount: amount } : line,
					),
				}),

			removeLine: (key) =>
				set({ lines: get().lines.filter((line) => line.key !== key) }),

			setCustomer: (customer) => set({ customer }),
			setDiscount: (discount) => set({ discount }),

			replaceLines: (lines) => set({ lines, uuid: get().uuid ?? newUuid() }),
			restoreParkedCart: ({ uuid, branchId, lines, customer, discount }) =>
				set({
					uuid: uuid ?? newUuid(),
					branchId,
					lines,
					customer: customer ?? null,
					discount: discount ?? null,
				}),

			// A fresh uuid only on clear — that is what marks the end of one
			// basket and the start of the next.
			clear: () =>
				set({ uuid: null, lines: [], customer: null, discount: null }),

			subtotal: () =>
				get().lines.reduce(
					(sum, line) => sum + line.quantity * line.unitPrice - line.lineDiscount,
					0,
				),

			discountTotal: () => {
				const discount = get().discount;
				if (!discount) return 0;

				if (discount.amount !== undefined) {
					return Math.min(discount.amount, get().subtotal());
				}

				// Every discount applies to the whole cart — per-product
				// eligibility was dropped on 2026-08-06, so this mirrors
				// SaleService again. A rate is always supplied by the caller
				// now that discount types are rows carrying their own
				// percentage; there is no statutory constant to fall back to.
				const base = get().subtotal();
				const percentage = discount.percentage ?? 0;

				return Math.min((base * percentage) / 100, base);
			},

			total: () => Math.max(get().subtotal() - get().discountTotal(), 0),

			itemCount: () => get().lines.length,
		}),
		{
			name: "pos-cart",
			storage: createJSONStorage(() => sessionStorage),
			// Only the cart itself; the computed helpers are functions.
			partialize: (state) => ({
				uuid: state.uuid,
				branchId: state.branchId,
				lines: state.lines,
				customer: state.customer,
				discount: state.discount,
			}),
		},
	),
);
