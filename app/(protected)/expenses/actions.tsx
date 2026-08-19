"use client";

import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Can from "@/components/can";
import { useApproveExpense } from "@/hooks/use-expense";
import { StoreExpenseResponse } from "@/types";

export default function Actions({ expense }: { expense: StoreExpenseResponse }) {
	const approve = useApproveExpense();

	if (expense.is_approved) return null;

	return (
		// A cashier records what she spends; the owner approves it afterwards.
		// That split is what makes a fabricated expense visible.
		<Can permission="expenses.approve">
			<Button
				variant="ghost"
				size="sm"
				disabled={approve.isPending}
				onClick={() =>
					approve.mutate({ id: expense.id, storeId: expense.store_id })
				}
			>
				<CheckIcon className="size-4" />
				Approve
			</Button>
		</Can>
	);
}
