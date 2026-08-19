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
import { useCloseShift, useOpenShift } from "@/hooks/use-pos";
import { CashDrawerSessionResponse } from "@/types";
import { peso } from "@/lib/money";

export function OpenShiftDialog({
	branchId,
	open,
	onOpenChange,
}: {
	branchId: number;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const [float, setFloat] = useState("");
	const openShift = useOpenShift();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle>Open shift</DialogTitle>
					<DialogDescription>
						Enter the opening cash in the drawer. Selling is blocked until a shift is
						open.
					</DialogDescription>
				</DialogHeader>

				<FieldGroup>
					<Field>
						<Label htmlFor="opening_float">Opening cash</Label>
						<MoneyInput
							id="opening_float"
							className="text-lg tabular-nums"
							value={float}
							onValueChange={(value) => setFloat(String(value))}
						/>
					</Field>
				</FieldGroup>

				<DialogFooter>
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button
						disabled={openShift.isPending}
						onClick={() =>
							openShift.mutate(
								{ branchId, openingFloat: Number(float) || 0 },
								{ onSuccess: () => onOpenChange(false) },
							)
						}
					>
						{openShift.isPending ? "Opening..." : "Open Shift"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

export function CloseShiftDialog({
	session,
	open,
	onOpenChange,
}: {
	session: CashDrawerSessionResponse;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const [counted, setCounted] = useState("");
	const [notes, setNotes] = useState("");
	const closeShift = useCloseShift();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle>Close shift</DialogTitle>
					<DialogDescription>
						Count the actual cash in the drawer. Any shortage or overage is shown
						afterwards.
					</DialogDescription>
				</DialogHeader>

				<FieldGroup>
					<div className="bg-muted flex justify-between rounded-md p-3 text-sm">
						<span>Opening cash</span>
						<span className="tabular-nums">{peso(session.opening_float)}</span>
					</div>

					<Field>
						<Label htmlFor="counted">Counted cash</Label>
						<MoneyInput
							id="counted"
							className="text-lg tabular-nums"
							value={counted}
							onValueChange={(value) => setCounted(String(value))}
						/>
					</Field>

					<Field>
						<Label htmlFor="notes">Notes</Label>
						<Input
							id="notes"
							placeholder="e.g. 20 short, bought ice"
							value={notes}
							onChange={(event) => setNotes(event.target.value)}
						/>
					</Field>
				</FieldGroup>

				<DialogFooter>
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button
						disabled={counted === "" || closeShift.isPending}
						onClick={() =>
							closeShift.mutate(
								{
									sessionId: session.id,
									countedCash: Number(counted),
									notes: notes || undefined,
								},
								{ onSuccess: () => onOpenChange(false) },
							)
						}
					>
						{closeShift.isPending ? "Closing..." : "Close Shift"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
