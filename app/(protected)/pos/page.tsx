"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { toast } from "sonner";
import {
	LockIcon,
	PauseIcon,
	PercentIcon,
	PlayIcon,
	Trash2,
	UnlockIcon,
} from "lucide-react";

import { useAssignedBranch } from "@/hooks/use-branch";
import { useCurrentShift, useDiscardCart, useResumeCart, useSuspendCart, useSuspensions } from "@/hooks/use-pos";
import { useBarcodeScanner } from "@/hooks/use-barcode-scanner";
import { productService } from "@/services/product-service";
import { useCartStore } from "@/stores/cartStore";
import { peso } from "@/lib/money";
import {
	ProductResponse,
	ProductUnitResponse,
	SaleResponse,
	SaleSuspensionResponse,
} from "@/types";

import Can from "@/components/can";
import CartPanel from "./cart-panel";
import QuickButtons from "./quick-buttons";
import ProductSearchPanel from "./product-search-panel";
import PaymentDialog from "./payment-dialog";
import DiscountDialog from "./discount-dialog";
import { CloseShiftDialog, OpenShiftDialog } from "./shift-dialogs";

/**
 * Discounts are hidden on the till for now.
 *
 * A flag rather than a deletion: the dialog, the cart's discount maths and the
 * `sales.discount` permission all still work, so turning this back on is one
 * line. Nothing else is stubbed out — a **parked cart resumed with a discount
 * still shows it** in the totals below, because hiding money the customer is
 * getting would be worse than showing a discount nobody can now apply.
 */
const SHOW_DISCOUNT = false;

export default function PosPage() {
	const cart = useCartStore();

	const [selectedBranchId, setSelectedBranchId] = useState<number | undefined>(
		cart.branchId ?? undefined,
	);
	const [payOpen, setPayOpen] = useState(false);
	const [discountOpen, setDiscountOpen] = useState(false);
	const [openShiftOpen, setOpenShiftOpen] = useState(false);
	const [closeShiftOpen, setCloseShiftOpen] = useState(false);
	const [lastSale, setLastSale] = useState<SaleResponse | null>(null);

	const { branches, only, isConfined } = useAssignedBranch();

	// Derived, not stored: a tindera assigned to a single branch should never
	// have to pick it. Setting this in an effect would cascade a render.
	const branchId = selectedBranchId ?? only?.id;

	const { data: shift, isLoading: shiftLoading } = useCurrentShift(branchId);
	const { data: suspensions } = useSuspensions(branchId);

	const suspendCart = useSuspendCart();
	const resumeCart = useResumeCart();
	const discardCart = useDiscardCart();

	const session = shift?.data ?? null;
	const canSell = !!session && !!branchId;

	const addToCart = (product: ProductResponse, unit: ProductUnitResponse) => {
		if (!canSell) {
			toast.error("Open a shift first.");

			return;
		}

		cart.addLine(product, unit);
	};

	const resumeParkedCart = (suspension: SaleSuspensionResponse) => {
		if (cart.itemCount() > 0) {
			toast.error("Park or clear the current cart before resuming another one.");

			return;
		}

		resumeCart.mutate(suspension.id, {
			onSuccess: (response) => {
				const parked = response.data.payload;

				cart.restoreParkedCart({
					uuid: parked.uuid,
					branchId: response.data.branch_id,
					lines: parked.items.map((item) => ({
						key: `${item.product_id}:${item.product_unit_id}`,
						productId: item.product_id,
						productUnitId: item.product_unit_id,
						productName: item.product_name ?? `Product #${item.product_id}`,
						unitName: item.unit_name ?? "Unit",
						unitPrice: Number(item.unit_price),
						quantity: Number(item.quantity),
						lineDiscount: Number(item.line_discount ?? 0),
						discountEligible: item.discount_eligible ?? false,
						conversionFactor: Number(item.conversion_factor ?? 1),
					})),
					customer: parked.customer,
					discount: parked.discount
						? {
								type: parked.discount.type,
								percentage: parked.discount.percentage,
								amount: parked.discount.amount,
								idNumber: parked.discount.id_number,
								customerName: parked.discount.customer_name,
								reason: parked.discount.reason,
							}
						: null,
				});
				setSelectedBranchId(response.data.branch_id);
				toast.success("Parked cart resumed with its saved prices.");
			},
		});
	};

	// A scanner types fast and ends with Enter; the hook ignores bursts that
	// land in a text field so search-by-typing still works.
	useBarcodeScanner(
		async (code) => {
			if (!canSell) return;

			try {
				const { product, product_unit_id } = (
					await productService.findByBarcode(code)
				).data;

				// The unit the barcode is printed on. No fallback: a barcode
				// lives on a selling unit, so a found code names exactly one
				// thing to sell — a box barcode adds a box.
				const unit = product.units?.find(
					(item: ProductUnitResponse) => item.id === product_unit_id,
				);

				if (!unit) {
					toast.error(`${product.name} has no selling unit set.`);

					return;
				}

				cart.addLine(product, unit);
				toast.success(`${product.name} — ${unit.unit?.name}`);
			} catch {
				toast.error(`No product for barcode ${code}`);
			}
		},
		{ enabled: canSell },
	);

	return (
		<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl">Point of Sale</h1>
					<p className="text-muted-foreground text-sm">
						{session
							? `Shift open · opening ${peso(session.opening_float)}`
							: "No shift open"}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{/* Locked to her branch rather than removed — the till header
					    is where a cashier checks she is ringing up the right
					    branch, and a missing control answers that less well than a
					    greyed-out one naming it. */}
					<Select
						value={branchId ? String(branchId) : ""}
						disabled={isConfined}
						onValueChange={(value) => {
							const next = Number(value);
							setSelectedBranchId(next);
							cart.setBranch(next);
						}}
					>
						<SelectTrigger className="w-48">
							<SelectValue placeholder="Select a branch" />
						</SelectTrigger>
						<SelectContent>
							{branches.map((branch) => (
								<SelectItem key={branch.id} value={String(branch.id)}>
									{branch.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					{session ? (
						<Can permission="shifts.close">
							<Button variant="outline" onClick={() => setCloseShiftOpen(true)}>
								<LockIcon /> Close shift
							</Button>
						</Can>
					) : (
						<Can permission="shifts.open">
							<Button
								disabled={!branchId || shiftLoading}
								onClick={() => setOpenShiftOpen(true)}
							>
								<UnlockIcon /> Open shift
							</Button>
						</Can>
					)}
				</div>
			</div>

			{/* A hard block, not a warning: no shift means no sale. */}
			{!canSell ? (
				<Card>
					<CardContent className="py-10 text-center">
						<p className="text-lg">No shift open</p>
						<p className="text-muted-foreground mt-1 text-sm">
							{branchId
								? "Open shift bago magbenta. Ito ang nagpapa-tugma ng laman ng kahon sa dulo ng araw."
								: "Select a branch first."}
						</p>
					</CardContent>
				</Card>
			) : (
				<div className="grid flex-1 gap-4 lg:grid-cols-[1fr_400px]">
					{/* --- picking --- */}
					<Card className="flex flex-col">
						<CardContent className="flex flex-1 flex-col gap-4 pt-6">
							<Tabs defaultValue="quick">
								<TabsList>
									<TabsTrigger value="quick">Frequent</TabsTrigger>
									<TabsTrigger value="search">Search</TabsTrigger>
									<TabsTrigger value="parked">
										Parked
										{suspensions?.data.length ? (
											<Badge variant="secondary" className="ml-2">
												{suspensions.data.length}
											</Badge>
										) : null}
									</TabsTrigger>
								</TabsList>

								<TabsContent value="quick" className="mt-4">
									<QuickButtons onPick={addToCart} />
								</TabsContent>

								<TabsContent value="search" className="mt-4">
									<ProductSearchPanel onPick={addToCart} />
								</TabsContent>

								<TabsContent value="parked" className="mt-4 space-y-2">
									{suspensions?.data.length === 0 ? (
										<p className="text-muted-foreground text-sm">
											No parked carts.
										</p>
									) : null}
									{suspensions?.data.map((suspension) => (
										<div
											key={suspension.id}
											className="flex items-center gap-2 rounded-md border p-2"
										>
											<div className="min-w-0 flex-1">
												<p className="truncate text-sm">
													{suspension.label ?? `Cart #${suspension.id}`}
												</p>
												<p className="text-muted-foreground text-xs">
													{suspension.item_count} item
													{suspension.item_count === 1 ? "" : "s"} ·{" "}
													{suspension.suspended_at}
												</p>
												<p className="text-xs font-medium text-amber-600">
													Expires in{" "}
													{Math.max(
														1,
														Math.ceil(suspension.seconds_remaining / 60),
													)}{" "}
													min
												</p>
											</div>
											<Button
												type="button"
												size="sm"
												disabled={resumeCart.isPending}
												onClick={() => resumeParkedCart(suspension)}
											>
												<PlayIcon /> Resume
											</Button>
											<Button
												type="button"
												size="sm"
												variant="ghost"
												onClick={() => discardCart.mutate(suspension.id)}
											>
												<Trash2 className="size-4" />
											</Button>
										</div>
									))}
								</TabsContent>
							</Tabs>
						</CardContent>
					</Card>

					{/* --- cart --- */}
					<Card className="flex flex-col">
						<CardContent className="flex flex-1 flex-col pt-6">
							<CartPanel />

							<Separator className="my-3" />

							<div className="space-y-1 text-sm">
								<div className="flex justify-between">
									<span>Subtotal</span>
									<span className="tabular-nums">{peso(cart.subtotal())}</span>
								</div>
								{cart.discountTotal() > 0 ? (
									<div className="flex justify-between text-emerald-600">
										<span>
											Discount
											{cart.discount ? ` (${cart.discount.type})` : ""}
										</span>
										<span className="tabular-nums">
											-{peso(cart.discountTotal())}
										</span>
									</div>
								) : null}
								<div className="flex justify-between text-xl font-semibold">
									<span>Total</span>
									<span className="tabular-nums">{peso(cart.total())}</span>
								</div>
							</div>

							<div className="mt-3 grid grid-cols-2 gap-2">
								{SHOW_DISCOUNT ? (
									<Can permission="sales.discount">
										<Button
											variant="outline"
											disabled={cart.itemCount() === 0}
											onClick={() => setDiscountOpen(true)}
										>
											<PercentIcon /> Discount
										</Button>
									</Can>
								) : null}

								<Can permission="sales.suspend">
									<Button
										variant="outline"
										disabled={cart.itemCount() === 0}
										onClick={() =>
											suspendCart.mutate(
												{
													branchId: branchId!,
													label: cart.customer?.nickname ?? undefined,
													payload: {
														uuid: cart.uuid,
														items: cart.lines.map((line) => ({
															product_id: line.productId,
															product_unit_id: line.productUnitId,
															quantity: line.quantity,
															unit_price: String(line.unitPrice),
															product_name: line.productName,
															unit_name: line.unitName,
															line_discount: String(line.lineDiscount),
															discount_eligible: line.discountEligible,
															conversion_factor: String(line.conversionFactor),
														})),
														customer: cart.customer,
														discount: cart.discount
															? {
																type: cart.discount.type,
																percentage: cart.discount.percentage,
																amount: cart.discount.amount,
																id_number: cart.discount.idNumber,
																customer_name: cart.discount.customerName,
																reason: cart.discount.reason,
															}
															: null,
													},
												},
												{ onSuccess: () => cart.clear() },
											)
										}
									>
										<PauseIcon /> Park
									</Button>
								</Can>

								<Button
									variant="ghost"
									disabled={cart.itemCount() === 0}
									onClick={() => cart.clear()}
								>
									Clear
								</Button>

								<Button
									className="col-span-2 h-12 text-base"
									disabled={cart.itemCount() === 0}
									onClick={() => setPayOpen(true)}
								>
									Pay · {peso(cart.total())}
								</Button>
							</div>

							{lastSale ? (
								<p className="text-muted-foreground mt-3 text-xs">
									Last sale: {lastSale.sale_number} · {peso(lastSale.total)} ·
									change {peso(lastSale.change_due)}
								</p>
							) : null}
						</CardContent>
					</Card>
				</div>
			)}

			{branchId ? (
				<>
					<OpenShiftDialog
						branchId={branchId}
						open={openShiftOpen}
						onOpenChange={setOpenShiftOpen}
					/>
					<PaymentDialog
						branchId={branchId}
						open={payOpen}
						onOpenChange={setPayOpen}
						onCompleted={(sale) => {
							setLastSale(sale);
							cart.clear();
							toast.success(
								`${sale.sale_number} · change ${peso(sale.change_due)}`,
							);
						}}
					/>
				</>
			) : null}

			{session ? (
				<CloseShiftDialog
					session={session}
					open={closeShiftOpen}
					onOpenChange={setCloseShiftOpen}
				/>
			) : null}

			{SHOW_DISCOUNT ? (
				<DiscountDialog open={discountOpen} onOpenChange={setDiscountOpen} />
			) : null}
		</div>
	);
}
