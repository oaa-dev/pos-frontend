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
import { SupplierFormData, supplierSchema } from "@/schemas";
import { useCreateSupplier, useUpdateSupplier } from "@/hooks/use-supplier";
import { SupplierResponse } from "@/types";
import StoreFormField from "@/components/store-form-field";
import { useFormStore } from "@/hooks/use-form-store";

type Props = {
	supplier?: SupplierResponse;
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export default function SupplierFormDialog({
	supplier,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;
	const isEdit = !!supplier;
	const { storeId, setStoreId, canSelectStore } = useFormStore(supplier?.store_id);

	const createSupplier = useCreateSupplier();
	const updateSupplier = useUpdateSupplier();
	const pending = createSupplier.isPending || updateSupplier.isPending;

	const defaults = (): SupplierFormData => ({
		name: supplier?.name ?? "",
		contact_person: supplier?.contact_person ?? "",
		phone: supplier?.phone ?? "",
		email: supplier?.email ?? "",
		notes: supplier?.notes ?? "",
		status: supplier?.status ?? "active",
	});

	const form = useForm<SupplierFormData>({
		resolver: zodResolver(supplierSchema),
		defaultValues: defaults(),
	});

	useEffect(() => {
		if (open) form.reset(defaults());
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, supplier?.id]);

	const setOpen = (next: boolean) => {
		if (!next) setStoreId(undefined);
		if (isControlled) onOpenChange?.(next);
		else setInternalOpen(next);
	};

	const onSubmit = (data: SupplierFormData) => {
		const payload = {
			store_id: storeId,
			name: data.name,
			contact_person: data.contact_person || null,
			phone: data.phone || null,
			email: data.email || null,
			notes: data.notes || null,
			status: data.status,
		};

		const onSuccess = () => setOpen(false);

		if (isEdit) {
			updateSupplier.mutate({ id: supplier.id, ...payload }, { onSuccess });
		} else {
			createSupplier.mutate(payload, { onSuccess });
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="sm:max-w-sm">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>
							{isEdit ? "Edit supplier" : "New supplier"}
						</DialogTitle>
						<DialogDescription>
							Who you buy stock from. Costs are remembered per supplier as you
							receive deliveries.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
						{canSelectStore ? (
							<StoreFormField
								value={storeId}
								onChange={setStoreId}
								disabled={isEdit}
							/>
						) : null}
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
							<Label htmlFor="contact_person">Contact person</Label>
							<Input id="contact_person" {...form.register("contact_person")} />
						</Field>
						<Field>
							<Label htmlFor="phone">Phone</Label>
							<Input
								id="phone"
								placeholder="09XXXXXXXXX"
								{...form.register("phone")}
							/>
						</Field>
						<Field>
							<Label htmlFor="email">Email</Label>
							<Input id="email" {...form.register("email")} />
							<FieldError errors={[form.formState.errors.email]} />
						</Field>
						<Field>
							<Label htmlFor="notes">Notes</Label>
							<Input id="notes" {...form.register("notes")} />
						</Field>
						<Field orientation="horizontal">
							<Controller
								control={form.control}
								name="status"
								render={({ field }) => (
									<Switch
										id="status"
										checked={field.value === "active"}
										onCheckedChange={(checked) =>
											field.onChange(checked ? "active" : "inactive")
										}
									/>
								)}
							/>
							<Label htmlFor="status">Active</Label>
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={pending || !storeId}>
							{pending ? "Saving..." : "Save changes"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
