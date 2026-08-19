"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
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
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAddStoreOwner } from "@/hooks/use-store-management";
import { StoreOwnerFormData, storeOwnerSchema } from "@/schemas";
import { ApiError, StoreResponse } from "@/types";

/**
 * Creates the login account that will run an unfinished store.
 *
 * It is a normal user in that store with the Owner role, not a separate owner
 * record.
 */
export default function AddOwnerDialog({
	trigger,
	open: controlledOpen,
	onOpenChange,
	store,
}: {
	/** Uncontrolled when a trigger is given, controlled when `open` is. */
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	store: StoreResponse;
}) {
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
	const addOwner = useAddStoreOwner();

	const form = useForm<StoreOwnerFormData>({
		resolver: zodResolver(storeOwnerSchema),
		defaultValues: {
			firstname: "",
			lastname: "",
			email: "",
			phone_number: "",
			password: "",
			password_confirmation: "",
		},
	});

	const onSubmit = (values: StoreOwnerFormData) => {
		addOwner.mutate(
			{ id: store.id, ...values },
			{
				onSuccess: () => {
					form.reset();
					setOpen(false);
				},
				onError: (error) => {
					const axiosError = error as AxiosError<ApiError>;

					// An email already in use is by far the likeliest failure —
					// addresses are globally unique, not per store — so it has to
					// land on the field rather than as a banner.
					if (axiosError.response?.data?.errors) {
						Object.entries(axiosError.response.data.errors).forEach(
							([key, value]) => {
								form.setError(key as keyof StoreOwnerFormData, {
									message: Array.isArray(value) ? value[0] : value,
								});
							},
						);
					} else {
						form.setError("root", {
							message:
								axiosError.response?.data?.message ||
								"Could not add the owner. Please try again.",
						});
					}
				},
			},
		);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Add login account</DialogTitle>
					<DialogDescription>
						Creates a user for {store.name} with the Owner role. They will log
						in with this email and password.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={form.handleSubmit(onSubmit)}>
					<FieldGroup>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Field>
								<FieldLabel htmlFor="firstname">First name</FieldLabel>
								<Input id="firstname" {...form.register("firstname")} />
								<FieldError errors={[form.formState.errors.firstname]} />
							</Field>
							<Field>
								<FieldLabel htmlFor="lastname">Last name</FieldLabel>
								<Input id="lastname" {...form.register("lastname")} />
								<FieldError errors={[form.formState.errors.lastname]} />
							</Field>
						</div>

						<Field>
							<FieldLabel htmlFor="owner-email">Email</FieldLabel>
							<Input
								id="owner-email"
								type="email"
								{...form.register("email")}
							/>
							<FieldError errors={[form.formState.errors.email]} />
						</Field>

						<Field>
							<FieldLabel htmlFor="phone_number">Phone</FieldLabel>
							<Input id="phone_number" {...form.register("phone_number")} />
							<FieldError errors={[form.formState.errors.phone_number]} />
						</Field>

						<Field>
							<FieldLabel htmlFor="owner-password">Password</FieldLabel>
							<Input
								id="owner-password"
								type="password"
								{...form.register("password")}
							/>
							<FieldError errors={[form.formState.errors.password]} />
						</Field>

						<Field>
							<FieldLabel htmlFor="owner-password-confirm">
								Confirm password
							</FieldLabel>
							<Input
								id="owner-password-confirm"
								type="password"
								{...form.register("password_confirmation")}
							/>
							<FieldError
								errors={[form.formState.errors.password_confirmation]}
							/>
						</Field>

						<FieldError errors={[form.formState.errors.root]} />
					</FieldGroup>

					<DialogFooter className="mt-6">
						<DialogClose render={<Button variant="outline" type="button" />}>
							Cancel
						</DialogClose>
						<Button type="submit" disabled={addOwner.isPending}>
							{addOwner.isPending ? "Adding…" : "Add account"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
