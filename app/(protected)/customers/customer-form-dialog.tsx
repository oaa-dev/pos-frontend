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
import { CustomerFormData, customerSchema } from "@/schemas";
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/use-customer";
import { CustomerResponse } from "@/types";
import StoreFormField from "@/components/store-form-field";
import { useFormStore } from "@/hooks/use-form-store";

type Props = {
	customer?: CustomerResponse;
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export default function CustomerFormDialog({
	customer,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;
	const isEdit = !!customer;
	const { storeId, setStoreId, canSelectStore } = useFormStore(customer?.store_id);

	const createCustomer = useCreateCustomer();
	const updateCustomer = useUpdateCustomer();
	const pending = createCustomer.isPending || updateCustomer.isPending;

	const form = useForm<CustomerFormData>({
		resolver: zodResolver(customerSchema),
		defaultValues: {
			name: customer?.name ?? "",
			nickname: customer?.nickname ?? "",
			phone: customer?.phone ?? "",
			is_blocked: customer?.is_blocked ?? false,
			notes: customer?.notes ?? "",
		},
	});

	useEffect(() => {
		if (!open) return;

		form.reset({
			name: customer?.name ?? "",
			nickname: customer?.nickname ?? "",
			phone: customer?.phone ?? "",
			is_blocked: customer?.is_blocked ?? false,
			notes: customer?.notes ?? "",
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, customer?.id]);

	const setOpen = (next: boolean) => {
		if (!next) setStoreId(undefined);
		if (isControlled) onOpenChange?.(next);
		else setInternalOpen(next);
	};

	const onSubmit = (data: CustomerFormData) => {
		const payload = {
			store_id: storeId,
			name: data.name,
			nickname: data.nickname || null,
			phone: data.phone || null,
			is_blocked: data.is_blocked,
			notes: data.notes || null,
		};

		const onSuccess = () => setOpen(false);

		if (isEdit) {
			updateCustomer.mutate({ id: customer.id, ...payload }, { onSuccess });
		} else {
			createCustomer.mutate(payload, { onSuccess });
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="sm:max-w-sm">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>{isEdit ? "Edit customer" : "New customer"}</DialogTitle>
						<DialogDescription>
							The nickname is what the terminal searches on, so add it if they have one.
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
							<Label htmlFor="name">Full name</Label>
							<Input
								id="name"
								placeholder="Elena Dela Cruz"
								{...form.register("name")}
							/>
							<FieldError errors={[form.formState.errors.name]} />
						</Field>
						<Field>
							<Label htmlFor="nickname">Nickname</Label>
							<Input
								id="nickname"
								placeholder="Aling Nena"
								{...form.register("nickname")}
							/>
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
							<Label htmlFor="notes">Notes</Label>
							<Input id="notes" {...form.register("notes")} />
						</Field>
						<Field orientation="horizontal">
							<Controller
								control={form.control}
								name="is_blocked"
								render={({ field }) => (
									<Switch
										id="is_blocked"
										checked={field.value}
										onCheckedChange={field.onChange}
									/>
								)}
							/>
							<Label htmlFor="is_blocked">Block from credit</Label>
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
