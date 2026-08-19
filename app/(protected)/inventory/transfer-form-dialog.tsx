"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, PlusCircle, Trash2 } from "lucide-react";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

import ProductThumb from "@/components/product-thumb";
import { useBranchOptions } from "@/hooks/use-branch";
import { useProductOptions } from "@/hooks/use-product";
import { useCreateStockTransfer } from "@/hooks/use-stock-transfer";
import { StockTransferFormData, stockTransferSchema } from "@/schemas";
import { ProductResponse } from "@/types";

type Props = {
	/** Uncontrolled when a trigger is given, controlled when `open` is. */
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

const EMPTY = {
	from_branch_id: 0,
	to_branch_id: 0,
	notes: "",
	items: [],
};

export default function TransferFormDialog({
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;

	// Search picks what to append; it is never submitted.
	const [search, setSearch] = useState("");

	const { data: branches } = useBranchOptions();
	const { data: products } = useProductOptions(search);
	const createTransfer = useCreateStockTransfer();

	const form = useForm<StockTransferFormData>({
		resolver: zodResolver(stockTransferSchema),
		defaultValues: EMPTY,
	});

	const items = useFieldArray({ control: form.control, name: "items" });

	// Cleared on close rather than in an effect — setState inside an effect
	// cascades a render, and the dialog already owns this transition.
	const setOpen = (next: boolean) => {
		if (!next) {
			form.reset(EMPTY);
			setSearch("");
		}

		if (isControlled) {
			onOpenChange?.(next);
		} else {
			setInternalOpen(next);
		}
	};

	const addProduct = (product: ProductResponse) => {
		// Transfers move whole selling units, so the largest is the sensible
		// default — you move a box between branches, not a sachet.
		const unit = product.units?.find((item) => !item.is_base) ?? product.units?.[0];

		items.append({
			product_id: product.id,
			product_name: product.name,
			unit_options: (product.units ?? []).map((item) => ({
				id: item.id,
				label: item.unit?.name ?? `Unit ${item.id}`,
			})),
			product_unit_id: unit?.id ?? 0,
			quantity: 1,
		});

		setSearch("");
	};

	const onSubmit = (data: StockTransferFormData) => {
		createTransfer.mutate(
			{
				from_branch_id: data.from_branch_id,
				to_branch_id: data.to_branch_id,
				notes: data.notes || null,
				// The display-only fields stay out of the payload.
				items: data.items.map((line) => ({
					product_id: line.product_id,
					product_unit_id: line.product_unit_id,
					quantity: line.quantity,
				})),
			},
			{ onSuccess: () => setOpen(false) },
		);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>Transfer stock</DialogTitle>
						<DialogDescription>
							What is moving, and where to. The stock moves as soon as you
							confirm — it leaves the origin and arrives at the destination in
							one step, and there is no undo. Correct a mistake with a transfer
							back the other way.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
						<div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
							<Field>
								<Label htmlFor="from_branch_id">From</Label>
								<Controller
									control={form.control}
									name="from_branch_id"
									render={({ field }) => (
										<Select
											value={field.value ? String(field.value) : ""}
											onValueChange={(value) => field.onChange(Number(value ?? 0))}
										>
											<SelectTrigger id="from_branch_id" className="w-full">
												<SelectValue placeholder="Origin branch" />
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
								<FieldError errors={[form.formState.errors.from_branch_id]} />
							</Field>

							<ArrowRight className="text-muted-foreground mb-2 size-4" />

							<Field>
								<Label htmlFor="to_branch_id">To</Label>
								<Controller
									control={form.control}
									name="to_branch_id"
									render={({ field }) => (
										<Select
											value={field.value ? String(field.value) : ""}
											onValueChange={(value) => field.onChange(Number(value ?? 0))}
										>
											<SelectTrigger id="to_branch_id" className="w-full">
												<SelectValue placeholder="Destination branch" />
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
								<FieldError errors={[form.formState.errors.to_branch_id]} />
							</Field>
						</div>

						<Separator />

						<Field>
							<Label htmlFor="transfer-search">Add products</Label>
							<Input
								id="transfer-search"
								placeholder="Search by name or barcode"
								value={search}
								onChange={(event) => setSearch(event.target.value)}
							/>
						</Field>

						{search && products?.data.length ? (
							<div className="max-h-40 overflow-y-auto rounded-md border">
								{products.data.map((product) => (
									<button
										key={product.id}
										type="button"
										className="hover:bg-muted flex w-full items-center gap-2 px-3 py-2 text-left text-sm"
										onClick={() => addProduct(product)}
									>
										<ProductThumb
											name={product.name}
											imageUrl={product.image_url}
											className="size-7 shrink-0"
										/>
										<span className="min-w-0 flex-1 truncate">{product.name}</span>
										<PlusCircle className="size-4 shrink-0" />
									</button>
								))}
							</div>
						) : null}

						{items.fields.length > 0 ? (
							<div className="space-y-2">
								{items.fields.map((line, index) => (
									<div
										key={line.id}
										className="grid grid-cols-[1fr_auto_auto] items-end gap-2 rounded-md border p-2"
									>
										<div className="min-w-0">
											<p className="truncate text-sm">{line.product_name}</p>
											<Controller
												control={form.control}
												name={`items.${index}.product_unit_id`}
												render={({ field }) => (
													<Select
														value={field.value ? String(field.value) : ""}
														onValueChange={(value) => field.onChange(Number(value ?? 0))}
													>
														<SelectTrigger className="mt-1 h-8">
															<SelectValue placeholder="Unit" />
														</SelectTrigger>
														<SelectContent>
															{line.unit_options.map((option) => (
																<SelectItem key={option.id} value={String(option.id)}>
																	{option.label}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												)}
											/>
										</div>

										<Field className="w-24">
											<Label className="text-xs">Qty</Label>
											{/* valueAsNumber, not z.coerce: Zod 4's coerce yields an
											    `unknown` input type that breaks the resolver. */}
											<Input
												type="number"
												step="any"
												min="0"
												{...form.register(`items.${index}.quantity`, {
													valueAsNumber: true,
												})}
											/>
										</Field>

										<Button
											type="button"
											variant="ghost"
											size="icon"
											onClick={() => items.remove(index)}
										>
											<Trash2 />
										</Button>
									</div>
								))}
							</div>
						) : (
							<p className="text-muted-foreground text-sm">
								No items yet — search above to add one.
							</p>
						)}

						<FieldError errors={[form.formState.errors.items?.root]} />

						<Field>
							<Label htmlFor="notes">Notes</Label>
							<Input id="notes" {...form.register("notes")} />
							<FieldError errors={[form.formState.errors.notes]} />
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={createTransfer.isPending}>
							{createTransfer.isPending ? "Transferring..." : "Transfer stock"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
