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
import { useState } from "react";
import { useCartStore } from "@/stores/cartStore";
import { SaleDiscountType } from "@/types";
import { peso } from "@/lib/money";

const TYPES: { value: SaleDiscountType; label: string }[] = [
	{ value: "senior", label: "Senior Citizen (20%)" },
	{ value: "pwd", label: "PWD (20%)" },
	{ value: "manual", label: "Manual" },
	{ value: "promotional", label: "Promo" },
	{ value: "employee", label: "Employee" },
	{ value: "wholesale", label: "Wholesale" },
];

export default function DiscountDialog({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const cart = useCartStore();
	const [type, setType] = useState<SaleDiscountType>("senior");
	const [amount, setAmount] = useState("");
	const [idNumber, setIdNumber] = useState("");
	const [customerName, setCustomerName] = useState("");

	const statutory = type === "senior" || type === "pwd";

	// The law asks for a logbook, not just a percentage — the API rejects a
	// senior or PWD discount without these, so the button stays disabled.
	const canApply = !statutory || (idNumber.trim() !== "" && customerName.trim() !== "");

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle>Discount</DialogTitle>
					<DialogDescription>
						Senior at PWD ay 20% sa mga qualified na produkto lamang — hindi sa
						lahat ng laman ng cart.
					</DialogDescription>
				</DialogHeader>

				<FieldGroup>
					<Field>
						<Label htmlFor="discount-type">Uri</Label>
						<Select
							value={type}
							onValueChange={(value) =>
								setType((value ?? "senior") as SaleDiscountType)
							}
						>
							<SelectTrigger id="discount-type">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{TYPES.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</Field>

					{statutory ? (
						<>
							{/* One base now: the discount covers the whole cart. */}
							<div className="bg-muted rounded-md p-3 text-sm">
								<div className="flex justify-between">
									<span>Buong cart</span>
									<span className="tabular-nums">{peso(cart.subtotal())}</span>
								</div>
							</div>

							<Field>
								<Label htmlFor="id_number">ID Number</Label>
								<Input
									id="id_number"
									placeholder="SC-12345"
									value={idNumber}
									onChange={(event) => setIdNumber(event.target.value)}
								/>
							</Field>
							<Field>
								<Label htmlFor="customer_name">Pangalan</Label>
								<Input
									id="customer_name"
									placeholder="Lola Nena"
									value={customerName}
									onChange={(event) => setCustomerName(event.target.value)}
								/>
							</Field>
						</>
					) : (
						<Field>
							<Label htmlFor="discount-amount">Halaga</Label>
							<MoneyInput
								id="discount-amount"
								value={amount}
								onValueChange={(value) => setAmount(String(value))}
							/>
						</Field>
					)}
				</FieldGroup>

				<DialogFooter>
					{cart.discount ? (
						<Button
							variant="outline"
							onClick={() => {
								cart.setDiscount(null);
								onOpenChange(false);
							}}
						>
							Alisin
						</Button>
					) : null}
					<Button
						disabled={!canApply}
						onClick={() => {
							cart.setDiscount({
								type,
								amount: statutory ? undefined : Number(amount) || 0,
								percentage: statutory ? 20 : undefined,
								idNumber: statutory ? idNumber : undefined,
								customerName: statutory ? customerName : undefined,
							});
							onOpenChange(false);
						}}
					>
						Apply
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
