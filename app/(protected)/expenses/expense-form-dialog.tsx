"use client";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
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
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExpenseFormData, expenseSchema } from "@/schemas";
import { useCreateExpense, useExpenseCategories } from "@/hooks/use-expense";
import { useBranchOptions } from "@/hooks/use-branch";
import StoreFormField from "@/components/store-form-field";
import { useFormStore } from "@/hooks/use-form-store";

const PAID_FROM = [
	{ value: "drawer", label: "Cash drawer" },
	{ value: "owner_pocket", label: "Owner's pocket" },
	{ value: "bank", label: "Bank" },
] as const;

export default function ExpenseFormDialog({ trigger }: { trigger: React.ReactElement }) {
	const [open, setOpen] = useState(false);
	const { storeId, setStoreId, canSelectStore } = useFormStore();

	const { data: branches } = useBranchOptions(storeId);
	const { data: categories } = useExpenseCategories(storeId);
	const createExpense = useCreateExpense();

	const form = useForm<ExpenseFormData>({
		resolver: zodResolver(expenseSchema),
		defaultValues: {
			branch_id: 0,
			expense_category_id: 0,
			amount: 0,
			description: "",
			paid_from: "drawer",
			incurred_at: "",
		},
	});

	const paidFrom = form.watch("paid_from");

	const close = () => {
		form.reset();
		setStoreId(undefined);
		setOpen(false);
	};

	const onSubmit = (data: ExpenseFormData) => {
		createExpense.mutate(
			{
				store_id: storeId,
				branch_id: data.branch_id,
				expense_category_id: data.expense_category_id,
				amount: data.amount,
				description: data.description || null,
				paid_from: data.paid_from,
				incurred_at: data.incurred_at || null,
			},
			{ onSuccess: close },
		);
	};

	return (
		<Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
			<DialogTrigger render={trigger} />
			<DialogContent className="sm:max-w-sm">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>Record expense</DialogTitle>
						<DialogDescription>
							Operating costs are what turn gross margin into real profit.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
						{canSelectStore ? (
							<StoreFormField
								value={storeId}
								onChange={(nextStoreId) => {
									setStoreId(nextStoreId);
									form.setValue("branch_id", 0);
									form.setValue("expense_category_id", 0);
								}}
							/>
						) : null}
						<Field>
							<Label htmlFor="branch_id">Branch</Label>
							<Controller
								control={form.control}
								name="branch_id"
								render={({ field }) => (
									<Select
										value={field.value ? String(field.value) : ""}
										onValueChange={(value) =>
											field.onChange(value ? Number(value) : 0)
										}
									>
										<SelectTrigger id="branch_id">
											<SelectValue placeholder="Select a branch" />
										</SelectTrigger>
										<SelectContent>
											{branches?.data.map((branch) => (
												<SelectItem key={branch.id} value={String(branch.id)}>
													{branch.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							<FieldError errors={[form.formState.errors.branch_id]} />
						</Field>

						<Field>
							<Label htmlFor="expense_category_id">Category</Label>
							<Controller
								control={form.control}
								name="expense_category_id"
								render={({ field }) => (
									<Select
										value={field.value ? String(field.value) : ""}
										onValueChange={(value) =>
											field.onChange(value ? Number(value) : 0)
										}
									>
										<SelectTrigger id="expense_category_id">
											<SelectValue placeholder="Select a category" />
										</SelectTrigger>
										<SelectContent>
											{categories?.data.map((category) => (
												<SelectItem
													key={category.id}
													value={String(category.id)}
												>
													{category.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							<FieldError errors={[form.formState.errors.expense_category_id]} />
						</Field>

						<Field>
							<Label htmlFor="amount">Amount</Label>
							<Controller
								control={form.control}
								name="amount"
								render={({ field }) => (
									<MoneyInput
										id="amount"
										className="text-lg tabular-nums"
										value={field.value}
										onValueChange={field.onChange}
										onBlur={field.onBlur}
									/>
								)}
							/>
							<FieldError errors={[form.formState.errors.amount]} />
						</Field>

						<Field>
							<Label htmlFor="paid_from">Paid from</Label>
							<Controller
								control={form.control}
								name="paid_from"
								render={({ field }) => (
									<Select
										value={field.value}
										onValueChange={(value) => field.onChange(value ?? "drawer")}
									>
										<SelectTrigger id="paid_from">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{PAID_FROM.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							{/* The distinction that keeps the shift honest. */}
							<p className="text-muted-foreground text-xs">
								{paidFrom === "drawer"
									? "Comes out of the till, so it lowers the expected cash at close."
									: "Does not touch the till — it lowers profit only."}
							</p>
						</Field>

						<Field>
							<Label htmlFor="description">Details</Label>
							<Input
								id="description"
								placeholder="e.g. Ice for the softdrink cooler"
								{...form.register("description")}
							/>
						</Field>

						<Field>
							<Label htmlFor="incurred_at">Date</Label>
							<Input
								id="incurred_at"
								type="date"
								{...form.register("incurred_at")}
							/>
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={createExpense.isPending || !storeId}>
							{createExpense.isPending ? "Saving..." : "Record expense"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
