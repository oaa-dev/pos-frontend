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
import { BranchFormData, branchSchema } from "@/schemas";
import { useCreateBranch, useUpdateBranch } from "@/hooks/use-branch";
import { BranchResponse } from "@/types";
import AddressFields, {
	AddressValue,
	EMPTY_ADDRESS,
	isAddressComplete,
	isAddressEmpty,
} from "@/components/address-fields";
import { Separator } from "@/components/ui/separator";
import StoreFormField from "@/components/store-form-field";
import { useFormStore } from "@/hooks/use-form-store";

type Props = {
	branch?: BranchResponse;
	/** Uncontrolled when a trigger is given, controlled when `open` is. */
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export default function BranchFormDialog({
	branch,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;

	const isEdit = !!branch;
	const { storeId, setStoreId, canSelectStore } = useFormStore(branch?.store_id);
	const createBranch = useCreateBranch();
	const updateBranch = useUpdateBranch();
	const pending = createBranch.isPending || updateBranch.isPending;

	// The API returns `address` as an explicit null for a branch without one
	// (callback-form whenLoaded), so guard on the value, not on the key.
	const toAddress = (source?: BranchResponse): AddressValue =>
		source?.address
			? {
					region_id: source.address.region_id,
					province_id: source.address.province_id,
					city_id: source.address.city_id,
					barangay_id: source.address.barangay_id,
					address_line: source.address.address_line ?? "",
					postal_code: source.address.postal_code ?? "",
				}
			: EMPTY_ADDRESS;

	const [addressError, setAddressError] = useState<string>();

	const form = useForm<BranchFormData>({
		resolver: zodResolver(branchSchema),
		defaultValues: {
			name: branch?.name ?? "",
			code: branch?.code ?? "",
			phone: branch?.phone ?? "",
			status: branch?.status ?? "active",
			opened_at: branch?.opened_at ?? "",
			address: toAddress(branch),
		},
	});

	// The row can change under a mounted dialog when the table refetches, so
	// the form is re-seeded each time it opens rather than only on mount.
	useEffect(() => {
		if (!open) return;

		form.reset({
			name: branch?.name ?? "",
			code: branch?.code ?? "",
			phone: branch?.phone ?? "",
			status: branch?.status ?? "active",
			opened_at: branch?.opened_at ?? "",
			address: toAddress(branch),
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, branch?.id]);

	const setOpen = (next: boolean) => {
		// Cleared here rather than in the reset effect — setState inside an
		// effect cascades a render.
		setAddressError(undefined);

		if (!next) setStoreId(undefined);

		if (isControlled) {
			onOpenChange?.(next);
		} else {
			setInternalOpen(next);
		}
	};

	const onSubmit = (data: BranchFormData) => {
		const address = data.address;
		// Half-filled is the one invalid state: blanks would fail the API's
		// `exists:` rules with an unhelpful message, and dropping the address
		// would silently discard what was typed.
		if (!isAddressEmpty(address) && !isAddressComplete(address)) {
			setAddressError(
				"Complete region, city, and barangay — or leave the address blank entirely.",
			);

			return;
		}

		setAddressError(undefined);

		// An empty string means "not supplied", not "set to blank" — the code is
		// derived server-side when omitted.
		const payload = {
			store_id: storeId!,
			name: data.name,
			code: data.code || undefined,
			phone: data.phone || null,
			status: data.status,
			opened_at: data.opened_at || null,
			// Omitted entirely when untouched, so an update never clears an
			// existing address by accident.
			...(isAddressEmpty(address)
				? {}
				: {
						address: {
							region_id: address.region_id!,
							province_id: address.province_id,
							city_id: address.city_id!,
							barangay_id: address.barangay_id!,
							address_line: address.address_line || null,
							postal_code: address.postal_code || null,
						},
					}),
		};

		const onSuccess = () => setOpen(false);

		if (isEdit) {
			updateBranch.mutate({ id: branch.id, ...payload }, { onSuccess });
		} else {
			createBranch.mutate(payload, { onSuccess });
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>
							{isEdit ? "Edit Branch" : "Add New Branch"}
						</DialogTitle>
						<DialogDescription>
							{isEdit
								? "Update this branch's details."
								: "A code is generated from the name if you leave it blank."}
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
							<Label htmlFor="name">Branch Name</Label>
							<Input
								id="name"
								placeholder="e.g. Aling Nena Sari-Sari"
								{...form.register("name")}
							/>
							<FieldError errors={[form.formState.errors.name]} />
						</Field>
						<Field>
							<Label htmlFor="code">Code</Label>
							<Input
								id="code"
								placeholder="Auto-generated if blank"
								{...form.register("code")}
							/>
							<FieldError errors={[form.formState.errors.code]} />
						</Field>
						<Field>
							<Label htmlFor="phone">Phone</Label>
							<Input
								id="phone"
								placeholder="09XXXXXXXXX"
								{...form.register("phone")}
							/>
							<FieldError errors={[form.formState.errors.phone]} />
						</Field>
						<Field>
							<Label htmlFor="opened_at">Opened At</Label>
							<Input
								id="opened_at"
								type="date"
								{...form.register("opened_at")}
							/>
							<FieldError errors={[form.formState.errors.opened_at]} />
						</Field>
						<Separator />

						<Controller
							control={form.control}
							name="address"
							render={({ field }) => (
								<AddressFields
									value={field.value}
									onChange={field.onChange}
									error={addressError}
								/>
							)}
						/>

						<Separator />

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
