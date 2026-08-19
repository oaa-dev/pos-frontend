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
import { useState } from "react";
import { useWriteOffCredit } from "@/hooks/use-credit";
import { CustomerResponse } from "@/types";
import { peso } from "@/lib/money";

type Props = {
	customer: CustomerResponse;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

/**
 * Forgiving debt is the owner's call, so it takes a PIN entered at the
 * terminal rather than a re-login. No money moves, so it never touches the
 * drawer — a writeoff must not inflate the expected cash at close.
 */
export default function WriteOffDialog({ customer, open, onOpenChange }: Props) {
	const [amount, setAmount] = useState("");
	const [note, setNote] = useState("");
	const [pin, setPin] = useState("");

	const writeOff = useWriteOffCredit();
	const balance = Number(customer.current_balance);
	const value = Number(amount) || 0;

	const close = () => {
		setAmount("");
		setNote("");
		setPin("");
		onOpenChange(false);
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => (next ? onOpenChange(true) : close())}
		>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle>Write off utang</DialogTitle>
					<DialogDescription>
						Forgives debt that will not be paid. No money changes hands — this is
						not a payment.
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
						<Label htmlFor="writeoff-amount">Amount</Label>
						<MoneyInput
							id="writeoff-amount"
							value={amount}
							onValueChange={(value) => setAmount(String(value))}
						/>
					</Field>

					<Field>
						<Label htmlFor="writeoff-note">Reason</Label>
						<Input
							id="writeoff-note"
							placeholder="e.g. Moved away, uncollectable"
							value={note}
							onChange={(event) => setNote(event.target.value)}
						/>
					</Field>

					<Field>
						<Label htmlFor="writeoff-pin">Owner PIN</Label>
						<Input
							id="writeoff-pin"
							type="password"
							inputMode="numeric"
							value={pin}
							onChange={(event) => setPin(event.target.value)}
						/>
					</Field>
				</FieldGroup>

				<DialogFooter>
					<Button variant="outline" onClick={close}>
						Cancel
					</Button>
					<Button
						variant="destructive"
						disabled={
							value <= 0 || !note.trim() || pin.length < 4 || writeOff.isPending
						}
						onClick={() =>
							writeOff.mutate(
								{
									customerId: customer.id,
									amount: value,
									note: note.trim(),
									approvalPin: pin,
									storeId: customer.store_id ?? undefined,
								},
								{ onSuccess: close },
							)
						}
					>
						{writeOff.isPending ? "Writing off..." : "Write off"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
