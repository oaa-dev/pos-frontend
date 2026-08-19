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
import { Switch } from "@/components/ui/switch";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { DiscountTypeFormData, discountTypeSchema } from "@/schemas";
import { DiscountTypeResponse, SupplierResponse } from "@/types";
import {
	useCreateDiscountType,
	useUpdateDiscountType,
} from "@/hooks/use-discount";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type Props = {
	discount?: DiscountTypeResponse;
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export default function DiscountFormDialog({
	discount,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;
	const isEdit = !!discount;

	const createDiscount = useCreateDiscountType();
	const updateDiscount = useUpdateDiscountType();
	const pending = createDiscount.isPending || updateDiscount.isPending;

	const defaults = (): DiscountTypeFormData => ({
		name: discount?.name ?? "",
		percentage: discount?.percentage === null || discount?.percentage === undefined
			? undefined
			: Number(discount.percentage),
		requires_identification: discount?.requires_identification ?? false,
		status: discount?.status ?? "active",
	});

	const form = useForm<DiscountTypeFormData>({
		resolver: zodResolver(discountTypeSchema),
		defaultValues: defaults(),
	});

	useEffect(() => {
		if (open) form.reset(defaults());
	}, [open, discount?.id]);

	const setOpen = (next: boolean) => {
		if (isControlled) onOpenChange?.(next);
		else setInternalOpen(next);
	};

	const onSubmit = (data: DiscountTypeFormData) => {
		const payload = {
			name: data.name,
			percentage: data.percentage,
			requires_identification: data.requires_identification,
			status: data.status,
		};

		const onSuccess = () => setOpen(false);

		if (isEdit) {
			updateDiscount.mutate({ id: discount.id, ...payload }, { onSuccess });
		} else {
			createDiscount.mutate(payload, { onSuccess });
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="sm:max-w-sm">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>
							{isEdit ? "Edit discount" : "New discount"}
						</DialogTitle>
						<DialogDescription>
							Manage discount details for your store.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
						<Field>
							<Label htmlFor="name">Name</Label>
							<Input
								id="name"
								placeholder="e.g. Mang Tonyo Distribution"
								{...form.register("name")}
							/>
							<FieldError errors={[form.formState.errors.name]} />
						</Field>
						<Field>
							<Label htmlFor="percentage">Percentage</Label>
							<Input id="percentage" {...form.register("percentage")} />
						</Field>
						<Field>
							<Label htmlFor="requires_identification">
								Requires Identification
							</Label>
							<Controller
								control={form.control}
								name="requires_identification"
								render={({ field }) => (
									<Switch
										id="requires_identification"
										checked={field.value}
										onCheckedChange={field.onChange}
									/>
								)}
							/>
						</Field>
						<Field>
							<Label htmlFor="status">Status</Label>
							<Select>
								<SelectTrigger
									className="w-[180px]"
									{...form.register("status")}
								>
									<SelectValue placeholder="Status" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="active">Active</SelectItem>
									<SelectItem value="inactive">Inactive</SelectItem>
								</SelectContent>
							</Select>
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={pending}>
							{pending ? "Saving..." : "Save changes"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
