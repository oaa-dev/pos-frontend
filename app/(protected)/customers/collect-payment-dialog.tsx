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
import { useCollectPayment } from "@/hooks/use-credit";
import { useBranchOptions } from "@/hooks/use-branch";
import { CustomerResponse } from "@/types";
import { peso } from "@/lib/money";

type Props = {
	customer: CustomerResponse;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export default function CollectPaymentDialog({
	customer,
	open,
	onOpenChange,
}: Props) {
	const [amount, setAmount] = useState("");
	const [branchId, setBranchId] = useState("");
	const [note, setNote] = useState("");

	const { data: branches } = useBranchOptions(customer.store_id ?? undefined);
	const collect = useCollectPayment();

	const balance = Number(customer.current_balance);
	const value = Number(amount) || 0;
	const remaining = balance - value;

	const close = () => {
		setAmount("");
		setNote("");
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle>
						Payment from {customer.nickname ?? customer.name}
					</DialogTitle>
					<DialogDescription>
						Settles the oldest charges first.
					</DialogDescription>
				</DialogHeader>

				<FieldGroup>
					<div className="bg-muted flex items-center justify-between rounded-md p-3">
						<span className="text-sm">Current balance</span>
						<span className="text-lg font-semibold tabular-nums">
							{peso(balance)}
						</span>
					</div>

					<Field>
						<Label htmlFor="amount">Amount</Label>
						<MoneyInput
							id="amount"
							className="text-lg tabular-nums"
							value={amount}
							onValueChange={(value) => setAmount(String(value))}
						/>
						<div className="mt-2 flex gap-2">
							<Button
								type="button"
								variant="secondary"
								size="sm"
								onClick={() => setAmount(String(balance))}
							>
								Full ({peso(balance)})
							</Button>
						</div>
					</Field>

					<Field>
						<Label htmlFor="branch">Branch (for the shift)</Label>
						<Select
							value={branchId}
							onValueChange={(next) => setBranchId(next ?? "")}
						>
							<SelectTrigger id="branch">
								<SelectValue placeholder="Not tied to a shift" />
							</SelectTrigger>
							<SelectContent>
								{branches?.data.map((branch) => (
									<SelectItem key={branch.id} value={String(branch.id)}>
										{branch.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{/* Tying it to a branch lets the cash reconcile at close. */}
						<p className="text-muted-foreground text-xs">
							Pick a branch so the cash counts toward that shift&apos;s expected total.
						</p>
					</Field>

					<Field>
						<Label htmlFor="note">Note</Label>
						<Input
							id="note"
							value={note}
							onChange={(event) => setNote(event.target.value)}
						/>
					</Field>

					<div className="flex items-center justify-between text-sm">
						<span>Remaining</span>
						<span
							className={
								remaining < 0 ? "text-emerald-600 tabular-nums" : "tabular-nums"
							}
						>
							{peso(remaining)}
							{remaining < 0 ? " (overpaid)" : ""}
						</span>
					</div>
				</FieldGroup>

				<DialogFooter>
					<Button variant="outline" onClick={close}>
						Cancel
					</Button>
					<Button
						disabled={value <= 0 || collect.isPending}
						onClick={() =>
							collect.mutate(
								{
									customerId: customer.id,
									amount: value,
									branchId: branchId ? Number(branchId) : undefined,
									note: note || undefined,
									storeId: customer.store_id ?? undefined,
								},
								{ onSuccess: close },
							)
						}
					>
						{collect.isPending ? "Recording..." : "Record payment"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
