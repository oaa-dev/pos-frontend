"use client";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useUnitOptions } from "@/hooks/use-catalogue";
import { useUpdateProduct } from "@/hooks/use-product";
import { SellingUnitsFormData, sellingUnitsSchema } from "@/schemas";
import { ProductResponse } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusCircle, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";

/**
 * Every way a product is sold — the tingi ladder.
 *
 * Split out of the product form because the two are different jobs done at
 * different times: a product is created once, its selling units are tuned
 * whenever a price moves or a new pack size appears. Keeping them together
 * made a long form where the common edit was buried.
 *
 * A product created with no units lands here to get its first one.
 */
export default function SellingUnitsDialog({
	product,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: {
	product: ProductResponse;
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
	const open = controlledOpen ?? uncontrolledOpen;
	const setOpen = onOpenChange ?? setUncontrolledOpen;

	const { data: units } = useUnitOptions();
	const updateProduct = useUpdateProduct();

	const form = useForm<SellingUnitsFormData>({
		resolver: zodResolver(sellingUnitsSchema),
		defaultValues: { units: [] },
	});

	const unitFields = useFieldArray({ control: form.control, name: "units" });
	const watchedUnits = form.watch("units");

	// Reset from the product each time it opens, so a cancelled edit does not
	// linger into the next one.
	useEffect(() => {
		if (!open) return;

		form.reset({
			units: product.units?.length
				? product.units.map((unit) => ({
						unit_id: unit.unit_id,
						barcode: unit.barcode ?? "",
						conversion_factor: Number(unit.conversion_factor),
						selling_price: Number(unit.selling_price),
						is_base: unit.is_base,
						is_default_sale_unit: unit.is_default_sale_unit,
						sort_order: unit.sort_order,
					}))
				: [
						{
							unit_id: product.base_unit_id ?? 0,
							barcode: "",
							conversion_factor: 1,
							selling_price: 0,
							is_base: true,
							is_default_sale_unit: true,
							sort_order: 0,
						},
					],
		});
	}, [open, product, form]);

	/** Base and default are one-of: turning one on turns the rest off. */
	const setExclusive = (
		index: number,
		key: "is_base" | "is_default_sale_unit",
	) => {
		unitFields.fields.forEach((_, i) => {
			form.setValue(`units.${i}.${key}`, i === index);
		});

		// The base unit is the one stock is held in, so it converts 1:1 by
		// definition.
		if (key === "is_base") {
			form.setValue(`units.${index}.conversion_factor`, 1);
		}
	};

	const onSubmit = (data: SellingUnitsFormData) => {
		updateProduct.mutate(
			{ id: product.id, units: data.units },
			{ onSuccess: () => setOpen(false) },
		);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>Selling Units — {product.name}</DialogTitle>
						<DialogDescription>
							Every way this is sold. Stock is held in the base unit; the
							conversion factor is how many base units each pack holds — a strip
							of 10 sachets is 10. The barcode is the code printed on that
							pack, so scanning a box sells a box.
						</DialogDescription>
					</DialogHeader>

					<div className="flex items-center justify-end py-3">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() =>
								unitFields.append({
									unit_id: 0,
									barcode: "",
									conversion_factor: 1,
									selling_price: 0,
									is_base: false,
									is_default_sale_unit: false,
									sort_order: unitFields.fields.length,
								})
							}
						>
							<PlusCircle /> Add Unit
						</Button>
					</div>

					<div className="space-y-2">
						{unitFields.fields.map((fieldItem, index) => (
							<div
								key={fieldItem.id}
								className="grid grid-cols-12 items-end gap-2 rounded-md border p-3"
							>
								<div className="col-span-12 sm:col-span-3">
									<Label className="text-xs">Unit</Label>
									<Controller
										control={form.control}
										name={`units.${index}.unit_id`}
										render={({ field }) => (
											<Select
												value={field.value ? String(field.value) : ""}
												onValueChange={(value) =>
													field.onChange(value ? Number(value) : 0)
												}
											>
												<SelectTrigger>
													<SelectValue placeholder="Unit" />
												</SelectTrigger>
												<SelectContent>
													{units?.data.map((unit) => (
														<SelectItem key={unit.id} value={String(unit.id)}>
															{unit.name}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										)}
									/>
								</div>

								<div className="col-span-12 sm:col-span-3">
									<Label className="text-xs">Barcode</Label>
									<Input
										placeholder="Scan or leave blank"
										{...form.register(`units.${index}.barcode`)}
									/>
								</div>

								<div className="col-span-6 sm:col-span-2">
									<Label className="text-xs">Factor</Label>
									<Input
										type="number"
										step="0.0001"
										disabled={watchedUnits?.[index]?.is_base}
										{...form.register(`units.${index}.conversion_factor`, {
											valueAsNumber: true,
										})}
									/>
								</div>

								<div className="col-span-6 sm:col-span-2">
									<Label className="text-xs">Price</Label>
									<Controller
										control={form.control}
										name={`units.${index}.selling_price`}
										render={({ field }) => (
											<MoneyInput
												value={field.value}
												onValueChange={field.onChange}
												onBlur={field.onBlur}
											/>
										)}
									/>
								</div>

								<div className="col-span-4 sm:col-span-1">
									<Label className="text-xs">Base</Label>
									<Controller
										control={form.control}
										name={`units.${index}.is_base`}
										render={({ field }) => (
											<Switch
												checked={field.value}
												onCheckedChange={() => setExclusive(index, "is_base")}
											/>
										)}
									/>
								</div>

								<div className="col-span-6 sm:col-span-1">
									<Label className="text-xs">Default</Label>
									<Controller
										control={form.control}
										name={`units.${index}.is_default_sale_unit`}
										render={({ field }) => (
											<Switch
												checked={field.value}
												onCheckedChange={() =>
													setExclusive(index, "is_default_sale_unit")
												}
											/>
										)}
									/>
								</div>

								<div className="col-span-2 sm:col-span-12 flex justify-end">
									<Button
										type="button"
										variant="ghost"
										className="h-8 w-8 p-0"
										disabled={unitFields.fields.length === 1}
										onClick={() => unitFields.remove(index)}
									>
										<span className="sr-only">Remove unit</span>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							</div>
						))}
						<FieldError errors={[form.formState.errors.units as never]} />
					</div>

					<DialogFooter className="mt-4">
						<Button
							type="button"
							variant="outline"
							onClick={() => setOpen(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={updateProduct.isPending}>
							{updateProduct.isPending ? "Saving..." : "Save units"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
