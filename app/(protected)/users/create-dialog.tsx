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
import { PlusCircle } from "lucide-react";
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
import StoreFormField from "@/components/store-form-field";
import { useFormStore } from "@/hooks/use-form-store";
import { useState } from "react";
import { useCreateUser } from "@/hooks/use-user";
import { useRoleOptions } from "@/hooks/use-role";
import { CreateUserFormData, createUserSchema } from "@/schemas";
import { zodResolver } from "@hookform/resolvers/zod";

export default function CreateDialog() {
	// Controlled, so the dialog can close itself on success — it previously
	// stayed open after a successful create.
	const [open, setOpen] = useState(false);

	const createUser = useCreateUser();
	const { data: roles, isLoading: rolesLoading } = useRoleOptions();

	const { storeId, setStoreId, canSelectStore } = useFormStore();

	const createForm = useForm<CreateUserFormData>({
		resolver: zodResolver(createUserSchema),
		defaultValues: {
			lastname: "",
			firstname: "",
			email: "",
			role_id: undefined,
		},
	});

	const handleCreateUser = (data: CreateUserFormData) => {
		createUser.mutate({ ...data, store_id: storeId! }, {
			onSuccess: () => {
				createForm.reset();
				setOpen(false);
			},
			onError: (error) => {
				console.error("Create user failed:", error);
			},
		});
	};

	const handleOpenChange = (nextOpen: boolean) => {
		if (!nextOpen) {
			createForm.reset();
		}

		setOpen(nextOpen);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger
				render={
					<Button>
						<PlusCircle /> Add New
					</Button>
				}
			/>
			<DialogContent className="sm:max-w-sm">
				<form onSubmit={createForm.handleSubmit(handleCreateUser)}>
					<DialogHeader>
						<DialogTitle>Add New User</DialogTitle>
						<DialogDescription>
							Fill out the form below to add a new user
						</DialogDescription>
					</DialogHeader>
					<FieldGroup>
						{canSelectStore ? (
							<StoreFormField value={storeId} onChange={setStoreId} />
						) : null}
						<Field>
							<Label htmlFor="lastname">Last Name</Label>
							<Input
								id="lastname"
								placeholder="Enter last name"
								{...createForm.register("lastname")}
							/>
							<FieldError errors={[createForm.formState.errors.lastname]} />
						</Field>
						<Field>
							<Label htmlFor="firstname">First Name</Label>
							<Input
								id="firstname"
								placeholder="Enter first name"
								{...createForm.register("firstname")}
							/>
							<FieldError errors={[createForm.formState.errors.firstname]} />
						</Field>
						<Field>
							<Label htmlFor="email">Email Address</Label>
							<Input
								id="email"
								placeholder="Enter email"
								{...createForm.register("email")}
							/>
							<FieldError errors={[createForm.formState.errors.email]} />
						</Field>
						<Field>
							<Label htmlFor="role_id">Role</Label>
							<Controller
								control={createForm.control}
								name="role_id"
								render={({ field }) => (
									<Select
										value={field.value ? String(field.value) : ""}
										onValueChange={(value) =>
											field.onChange(value ? Number(value) : undefined)
										}
									>
										<SelectTrigger id="role_id">
											<SelectValue
												placeholder={
													rolesLoading ? "Loading roles..." : "Select a role"
												}
											/>
										</SelectTrigger>
										<SelectContent>
											{roles?.data.map((role) => (
												<SelectItem key={role.id} value={String(role.id)}>
													{role.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							<FieldError errors={[createForm.formState.errors.role_id]} />
						</Field>
					</FieldGroup>
					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={createUser.isPending || !storeId}>
							{createUser.isPending ? "Saving..." : "Save changes"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
