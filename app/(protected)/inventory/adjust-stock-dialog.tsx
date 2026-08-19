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
import { AdjustStockFormData, adjustStockSchema } from "@/schemas";
import { useAdjustStock } from "@/hooks/use-inventory";
import { useBranchOptions } from "@/hooks/use-branch";
import { ProductResponse } from "@/types";
import ProductPicker from "./product-picker";
import UnitSelect from "./unit-select";

/**
 * Reasons map to distinct movement types on the backend, which is what keeps
 * personal use and freebies out of the shrinkage figure.
 */
const REASONS = [
	{ value: "physical_count", label: "Physical count / bilang" },
	{ value: "spoilage", label: "Spoilage / sira" },
	{ value: "expired", label: "Expired" },
	{ value: "damaged", label: "Damaged" },
	{ value: "theft", label: "Theft / nawala" },
	{ value: "personal_use", label: "Personal use" },
	{ value: "freebie", label: "Freebie" },
	{ value: "supplier_return", label: "Supplier return" },
	{ value: "correction", label: "Correction" },
] as const;

export default function AdjustStockDialog({
	trigger,
}: {
	trigger: React.ReactElement;
}) {
	const [open, setOpen] = useState(false);
	const [product, setProduct] = useState<ProductResponse>();

	const { data: branches } = useBranchOptions();
	const adjustStock = useAdjustStock();

	const form = useForm<AdjustStockFormData>({
		resolver: zodResolver(adjustStockSchema),
		defaultValues: {
			branch_id: 0,
			reason: "physical_count",
			note: "",
			product_id: 0,
			product_unit_id: 0,
			quantity: -1,
		},
	});

	const close = () => {
		form.reset();
		setProduct(undefined);
		setOpen(false);
	};

	const pickProduct = (picked: ProductResponse) => {
		setProduct(picked);
		form.setValue("product_id", picked.id);

		const defaultUnit =
			picked.units?.find((unit) => unit.is_default_sale_unit) ??
			picked.units?.[0];
		form.setValue("product_unit_id", defaultUnit?.id ?? 0);
	};

	const onSubmit = (data: AdjustStockFormData) => {
		adjustStock.mutate(
			{
				branch_id: data.branch_id,
				reason: data.reason,
				note: data.note || null,
				items: [
					{
						product_id: data.product_id,
						product_unit_id: data.product_unit_id,
						quantity: data.quantity,
					},
				],
			},
			{ onSuccess: close },
		);
	};

	return (
		<Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
			<DialogTrigger render={trigger} />
			<DialogContent className="sm:max-w-md">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>Adjust Stock</DialogTitle>
						<DialogDescription>
							Negative removes stock, positive adds it back. Every adjustment is
							attributable to you and a reason.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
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

						<ProductPicker product={product} onPick={pickProduct} />
						<FieldError errors={[form.formState.errors.product_id]} />

						{product ? (
							<Controller
								control={form.control}
								name="product_unit_id"
								render={({ field }) => (
									<UnitSelect
										product={product}
										value={field.value}
										onChange={field.onChange}
									/>
								)}
							/>
						) : null}

						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<Label htmlFor="quantity">Quantity (signed)</Label>
								<Input
									id="quantity"
									type="number"
									step="0.001"
									{...form.register("quantity", { valueAsNumber: true })}
								/>
								<FieldError errors={[form.formState.errors.quantity]} />
							</Field>
							<Field>
								<Label htmlFor="reason">Reason</Label>
								<Controller
									control={form.control}
									name="reason"
									render={({ field }) => (
										<Select
											value={field.value}
											onValueChange={(value) =>
												field.onChange(value ?? "physical_count")
											}
										>
											<SelectTrigger id="reason">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{REASONS.map((reason) => (
													<SelectItem key={reason.value} value={reason.value}>
														{reason.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}
								/>
							</Field>
						</div>

						<Field>
							<Label htmlFor="note">Note</Label>
							<Input
								id="note"
								placeholder="e.g. Nag-expire ang gatas"
								{...form.register("note")}
							/>
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={adjustStock.isPending}>
							{adjustStock.isPending ? "Saving..." : "Adjust"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
