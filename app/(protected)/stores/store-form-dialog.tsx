"use client";

import { useEffect, useState } from "react";
import { Controller, type FieldPath, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";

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
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import StoreLogoField from "@/components/store-logo-field";
import {
	useCreateStore,
	useDeleteManagedStoreLogo,
	useUploadManagedStoreLogo,
	useUpdateManagedStore,
} from "@/hooks/use-store-management";
import { ManagedStoreFormData, managedStoreSchema } from "@/schemas";
import { ApiError, StoreResponse } from "@/types";

type Props = {
	/** Uncontrolled when a trigger is given, controlled when `open` is. */
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	/** Omitted when opening a new store. */
	store?: StoreResponse;
};

const EMPTY_ACCOUNT = {
	firstname: "",
	lastname: "",
	email: "",
	phone_number: "",
	password: "",
	password_confirmation: "",
};

export default function StoreFormDialog({
	trigger,
	store,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;

	const setOpen = (next: boolean) => {
		if (isControlled) {
			onOpenChange?.(next);
		} else {
			setInternalOpen(next);
		}
	};

	const uploadLogo = useUploadManagedStoreLogo();
	const removeLogo = useDeleteManagedStoreLogo();

	const create = useCreateStore();
	const update = useUpdateManagedStore();

	const editing = store !== undefined;

	const form = useForm<ManagedStoreFormData>({
		resolver: zodResolver(managedStoreSchema),
		defaultValues: {
			name: "",
			description: "",
			status: "active",
			account: editing ? undefined : { ...EMPTY_ACCOUNT },
		},
	});

	useEffect(() => {
		if (open) {
			form.reset({
				name: store?.name ?? "",
				description: store?.description ?? "",
				status: store?.status ?? "active",
				account: editing ? undefined : { ...EMPTY_ACCOUNT },
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, store?.id]);

	const onSubmit = (values: ManagedStoreFormData) => {
		if (editing) {
			update.mutate(
				{
					id: store.id,
					name: values.name,
					description: values.description,
					status: values.status,
				},
				{ onSuccess: () => setOpen(false) },
			);

			return;
		}

		create.mutate(values, {
			onSuccess: () => setOpen(false),
			onError: (error) => {
				const apiError = error as AxiosError<ApiError>;
				const errors = apiError.response?.data?.errors;

				if (errors) {
					Object.entries(errors).forEach(([key, value]) => {
						form.setError(key as FieldPath<ManagedStoreFormData>, {
							message: Array.isArray(value) ? value[0] : value,
						});
					});

					return;
				}

				form.setError("root", {
					message:
						apiError.response?.data?.message ??
						"Could not create the store and login account.",
				});
			},
		});
	};

	const pending = create.isPending || update.isPending;

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>{editing ? "Edit store" : "Open a store"}</DialogTitle>
					<DialogDescription>
						{editing
							? "Change the business details. The handle cannot be changed."
							: "Create the store and the user account that will log in and run it."}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={form.handleSubmit(onSubmit)}>
					<FieldGroup>
					{/* Edit-only: a store has no id to upload against until it
					    exists. Creating one and then adding its logo is two
					    steps, the same as adding its owner. */}
					{editing && store ? (
						<StoreLogoField
							name={store.name}
							logoUrl={store.logo_url}
							uploading={uploadLogo.isPending}
							removing={removeLogo.isPending}
							onUpload={(logo) => uploadLogo.mutate({ id: store.id, logo })}
							onRemove={() => removeLogo.mutate(store.id)}
						/>
					) : null}

						<Field>
							<FieldLabel htmlFor="name">Store name</FieldLabel>
							<Input id="name" {...form.register("name")} />
							<FieldError errors={[form.formState.errors.name]} />
						</Field>

						<Field>
							<FieldLabel htmlFor="description">Description</FieldLabel>
							<Textarea id="description" {...form.register("description")} />
							<FieldError errors={[form.formState.errors.description]} />
						</Field>

						{editing ? (
							<Field>
								<FieldLabel htmlFor="slug">Handle</FieldLabel>
								<Input id="slug" value={store.slug} readOnly />
								<FieldDescription>
									Fixed — other things may address the store by it.
								</FieldDescription>
							</Field>
						) : null}

						<Field>
							<FieldLabel htmlFor="status">Status</FieldLabel>
							<Controller
								name="status"
								control={form.control}
								render={({ field }) => (
									<Select
										value={field.value}
										// Base UI hands back `string | null`, and the field is a
										// plain string.
										onValueChange={(value) => field.onChange(value ?? "inactive")}
									>
										<SelectTrigger id="status">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="active">Active</SelectItem>
											<SelectItem value="inactive">Inactive</SelectItem>
										</SelectContent>
									</Select>
								)}
							/>
							{!editing ? (
								<FieldDescription>
									Active allows the new account to start using the store.
								</FieldDescription>
							) : null}
						</Field>

						{!editing ? (
							<div className="space-y-4 border-t pt-5">
								<div>
									<h3 className="font-medium">Store login account</h3>
									<p className="text-muted-foreground text-sm">
										This user receives the Owner role and can log in immediately.
									</p>
								</div>

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<Field>
										<FieldLabel htmlFor="account-firstname">First name</FieldLabel>
										<Input
											id="account-firstname"
											{...form.register("account.firstname")}
										/>
										<FieldError errors={[form.formState.errors.account?.firstname]} />
									</Field>
									<Field>
										<FieldLabel htmlFor="account-lastname">Last name</FieldLabel>
										<Input
											id="account-lastname"
											{...form.register("account.lastname")}
										/>
										<FieldError errors={[form.formState.errors.account?.lastname]} />
									</Field>
								</div>

								<Field>
									<FieldLabel htmlFor="account-email">Email</FieldLabel>
									<Input
										id="account-email"
										type="email"
										{...form.register("account.email")}
									/>
									<FieldError errors={[form.formState.errors.account?.email]} />
								</Field>

								<Field>
									<FieldLabel htmlFor="account-phone">Phone</FieldLabel>
									<Input
										id="account-phone"
										{...form.register("account.phone_number")}
									/>
									<FieldError errors={[form.formState.errors.account?.phone_number]} />
								</Field>

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<Field>
										<FieldLabel htmlFor="account-password">Password</FieldLabel>
										<Input
											id="account-password"
											type="password"
											{...form.register("account.password")}
										/>
										<FieldError errors={[form.formState.errors.account?.password]} />
									</Field>
									<Field>
										<FieldLabel htmlFor="account-password-confirm">
											Confirm password
										</FieldLabel>
										<Input
											id="account-password-confirm"
											type="password"
											{...form.register("account.password_confirmation")}
										/>
										<FieldError
											errors={[form.formState.errors.account?.password_confirmation]}
										/>
									</Field>
								</div>
							</div>
						) : null}

						<FieldError errors={[form.formState.errors.root]} />
					</FieldGroup>

					<DialogFooter className="mt-6">
						<DialogClose render={<Button variant="outline" type="button" />}>
							Cancel
						</DialogClose>
						<Button type="submit" disabled={pending}>
							{pending
								? "Saving…"
								: editing
									? "Save changes"
									: "Create store and account"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
