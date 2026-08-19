"use client";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cartStore";
import { useCreateSale } from "@/hooks/use-pos";
import { useCustomerSearch } from "@/hooks/use-customer";
import { peso } from "@/lib/money";
import { CreateSaleRequest, SaleResponse } from "@/types";

type Props = {
	branchId: number;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onCompleted: (sale: SaleResponse) => void;
};

const QUICK_TENDER = [20, 50, 100, 200, 500, 1000];

export default function PaymentDialog({
	branchId,
	open,
	onOpenChange,
	onCompleted,
}: Props) {
	const cart = useCartStore();
	const createSale = useCreateSale();

	const [tendered, setTendered] = useState("");
	const [creditAmount, setCreditAmount] = useState("");
	const [customerSearch, setCustomerSearch] = useState("");

	const { data: customers } = useCustomerSearch(customerSearch);

	const total = cart.total();
	const credit = Number(creditAmount) || 0;
	const cashDue = Math.max(total - credit, 0);
	const cash = Number(tendered) || 0;
	const change = Math.max(cash - cashDue, 0);
	const short = cashDue - cash;

	// Cleared on close, not in an effect on open — setting state inside an
	// effect cascades a render for no benefit here.
	const handleOpenChange = (next: boolean) => {
		if (!next) {
			setTendered("");
			setCreditAmount("");
		}

		onOpenChange(next);
	};

	const canPay =
		total > 0 &&
		cash >= cashDue &&
		(credit === 0 || cart.customer !== null) &&
		!createSale.isPending;

	const submit = () => {
		if (credit > 0 && !cart.customer) {
			toast.error("Select a customer for the credit portion.");

			return;
		}

		const payments: CreateSaleRequest["payments"] = [];

		if (cashDue > 0) payments.push({ method: "cash", amount: cashDue });
		if (credit > 0) payments.push({ method: "credit", amount: credit });

		const payload: CreateSaleRequest = {
			// The uuid was minted when the cart was first touched, and is reused
			// on every retry — that is what makes a repeated submit safe.
			uuid: cart.uuid!,
			branch_id: branchId,
			customer_id: cart.customer?.id ?? null,
			amount_tendered: cash,
			items: cart.lines.map((line) => ({
				product_id: line.productId,
				product_unit_id: line.productUnitId,
				quantity: line.quantity,
				unit_price: line.unitPrice,
				line_discount: line.lineDiscount || undefined,
			})),
			payments,
			discounts: cart.discount
				? [
						{
							type: cart.discount.type,
							percentage: cart.discount.percentage,
							amount: cart.discount.amount,
							id_number: cart.discount.idNumber,
							customer_name: cart.discount.customerName,
							reason: cart.discount.reason,
						},
					]
				: undefined,
		};

		createSale.mutate(payload, {
			onSuccess: (response) => {
				onCompleted(response.data);
				handleOpenChange(false);
			},
		});
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Payment</DialogTitle>
					<DialogDescription>
						{cart.itemCount()} item{cart.itemCount() === 1 ? "" : "s"} ·{" "}
						{peso(total)}
					</DialogDescription>
				</DialogHeader>

				<FieldGroup>
					<div className="bg-muted rounded-md p-3">
						<div className="flex justify-between text-sm">
							<span>Subtotal</span>
							<span className="tabular-nums">{peso(cart.subtotal())}</span>
						</div>
						{cart.discountTotal() > 0 ? (
							<div className="flex justify-between text-sm text-emerald-600">
								<span>Discount</span>
								<span className="tabular-nums">
									-{peso(cart.discountTotal())}
								</span>
							</div>
						) : null}
						<Separator className="my-2" />
						<div className="flex justify-between text-lg font-semibold">
							<span>Total</span>
							<span className="tabular-nums">{peso(total)}</span>
						</div>
					</div>

					<Field>
						<Label htmlFor="credit">Credit / utang (optional)</Label>
						<MoneyInput
							id="credit"
							placeholder="0.00"
							value={creditAmount}
							onValueChange={(value) => setCreditAmount(String(value))}
						/>
					</Field>

					{credit > 0 ? (
						<Field>
							<Label htmlFor="customer">Customer</Label>
							<Input
								id="customer"
								placeholder="Search by nickname"
								value={customerSearch}
								onChange={(event) => setCustomerSearch(event.target.value)}
							/>
							<Select
								value={cart.customer ? String(cart.customer.id) : ""}
								onValueChange={(value) => {
									const picked = customers?.data.find(
										(item) => item.id === Number(value),
									);
									cart.setCustomer(picked ?? null);
								}}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select a customer" />
								</SelectTrigger>
								<SelectContent>
									{customers?.data.map((customer) => (
										<SelectItem key={customer.id} value={String(customer.id)}>
											{customer.nickname ?? customer.name} · balance{" "}
											{peso(customer.current_balance)}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{cart.customer ? (
								<p className="text-muted-foreground text-xs">
									Current balance: {peso(cart.customer.current_balance)}
								</p>
							) : null}
						</Field>
					) : null}

					<Field>
						<Label htmlFor="tendered">Cash ({peso(cashDue)} due)</Label>
						<MoneyInput
							id="tendered"
							className="text-lg tabular-nums"
							value={tendered}
							onValueChange={(value) => setTendered(String(value))}
						/>
						<div className="mt-2 flex flex-wrap gap-2">
							<Button
								type="button"
								variant="secondary"
								size="sm"
								onClick={() => setTendered(String(cashDue))}
							>
								Exact
							</Button>
							{QUICK_TENDER.filter((amount) => amount >= cashDue).map(
								(amount) => (
									<Button
										key={amount}
										type="button"
										variant="secondary"
										size="sm"
										onClick={() => setTendered(String(amount))}
									>
										{amount}
									</Button>
								),
							)}
						</div>
					</Field>

					<div className="bg-muted flex items-center justify-between rounded-md p-3">
						<span className="text-sm">Change</span>
						<span className="text-2xl font-semibold tabular-nums">
							{peso(change)}
						</span>
					</div>

					{short > 0 ? (
						<p className="text-destructive text-sm">
							{peso(short)} short.
						</p>
					) : null}
				</FieldGroup>

				<DialogFooter>
					<Button variant="outline" onClick={() => handleOpenChange(false)}>
						Cancel
					</Button>
					<Button disabled={!canPay} onClick={submit}>
						{createSale.isPending ? "Recording..." : "Complete Sale"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
