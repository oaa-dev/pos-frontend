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
import { Separator } from "@/components/ui/separator";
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
import { ReceiveStockFormData, receiveStockSchema } from "@/schemas";
import { useReceiveStock } from "@/hooks/use-inventory";
import { useSupplierOptions } from "@/hooks/use-supplier";
import { useBranchOptions } from "@/hooks/use-branch";
import { ProductResponse } from "@/types";
import ProductPicker from "./product-picker";
import UnitSelect from "./unit-select";

export default function ReceiveStockDialog({
	trigger,
}: {
	trigger: React.ReactElement;
}) {
	const [open, setOpen] = useState(false);
	const [product, setProduct] = useState<ProductResponse>();

	const { data: branches } = useBranchOptions();
	const receiveStock = useReceiveStock();
	const { data: suppliers } = useSupplierOptions();

	const form = useForm<ReceiveStockFormData>({
		resolver: zodResolver(receiveStockSchema),
		defaultValues: {
			branch_id: 0,
			product_id: 0,
			product_unit_id: 0,
			quantity: 1,
			unit_cost: 0,
			expiry_date: "",
			batch_code: "",
			note: "",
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

		// Preselect what the counter would default to — one fewer decision.
		const defaultUnit =
			picked.units?.find((unit) => unit.is_default_sale_unit) ??
			picked.units?.[0];
		form.setValue("product_unit_id", defaultUnit?.id ?? 0);
	};

	const onSubmit = (data: ReceiveStockFormData) => {
		receiveStock.mutate(
			{
				branch_id: data.branch_id,
				product_id: data.product_id,
				product_unit_id: data.product_unit_id,
				quantity: data.quantity,
				unit_cost: data.unit_cost ?? 0,
				supplier_id: data.supplier_id ?? null,
				paid_from: data.paid_from ?? null,
				expiry_date: data.expiry_date || null,
				batch_code: data.batch_code || null,
				note: data.note || null,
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
						<DialogTitle>Stock in</DialogTitle>
						<DialogDescription>
							Stock arriving, however it arrived. Leave supplier and payment
							blank for an opening balance or a count; fill them in for a
							delivery — naming a payment from the drawer charges the till, so
							the shift reconciles instead of coming up short. Cost is per the
							unit you pick: a ₱700 box of 100 sachets is stored as ₱7.00 a
							sachet.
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
								<Label htmlFor="quantity">Quantity</Label>
								<Input
									id="quantity"
									type="number"
									step="0.001"
									{...form.register("quantity", { valueAsNumber: true })}
								/>
								<FieldError errors={[form.formState.errors.quantity]} />
							</Field>
							<Field>
								<Label htmlFor="unit_cost">Cost per unit</Label>
								<Controller
									control={form.control}
									name="unit_cost"
									render={({ field }) => (
										<MoneyInput
											id="unit_cost"
											scale={4}
											value={field.value}
											onValueChange={field.onChange}
											onBlur={field.onBlur}
										/>
									)}
								/>
							</Field>
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<Label htmlFor="expiry_date">Expiry date</Label>
								<Input
									id="expiry_date"
									type="date"
									{...form.register("expiry_date")}
								/>
							</Field>
							<Field>
								<Label htmlFor="batch_code">Batch code</Label>
								<Input id="batch_code" {...form.register("batch_code")} />
							</Field>
						</div>

						<Separator />

						{/* Blank for a count, filled in for a delivery. This is the
						    whole difference between the two, and it is what the owner
						    types rather than which screen she opened. */}
						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<Label htmlFor="supplier_id">Supplier</Label>
								<Controller
									control={form.control}
									name="supplier_id"
									render={({ field }) => (
										<Select
											value={field.value ? String(field.value) : ""}
											onValueChange={(value) =>
												field.onChange(value ? Number(value) : undefined)
											}
										>
											<SelectTrigger id="supplier_id" className="w-full">
												<SelectValue placeholder="Not recorded" />
											</SelectTrigger>
											<SelectContent>
												{suppliers?.data.map((supplier) => (
													<SelectItem key={supplier.id} value={String(supplier.id)}>
														{supplier.name}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}
								/>
							</Field>

							<Field>
								<Label htmlFor="paid_from">Paid from</Label>
								<Controller
									control={form.control}
									name="paid_from"
									render={({ field }) => (
										<Select
											value={field.value ?? ""}
											onValueChange={(value) =>
												field.onChange(value || undefined)
											}
										>
											<SelectTrigger id="paid_from" className="w-full">
												<SelectValue placeholder="Not paid / counted in" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="drawer">Drawer (charges the till)</SelectItem>
												<SelectItem value="owner_pocket">Owner&apos;s pocket</SelectItem>
												<SelectItem value="bank">Bank transfer</SelectItem>
											</SelectContent>
										</Select>
									)}
								/>
							</Field>
						</div>

						<Field>
							<Label htmlFor="note">Note</Label>
							<Input id="note" {...form.register("note")} />
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={receiveStock.isPending}>
							{receiveStock.isPending ? "Saving..." : "Receive"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
