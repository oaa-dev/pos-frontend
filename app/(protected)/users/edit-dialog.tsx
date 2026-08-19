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
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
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
import { zodResolver } from "@hookform/resolvers/zod";

import { useUpdateUser } from "@/hooks/use-user";
import { useRoleOptions } from "@/hooks/use-role";
import { UpdateUserFormData, updateUserSchema } from "@/schemas";
import { UserResponse } from "@/types";

const NO_ROLE = "none";

interface EditDialogProps {
	user: UserResponse;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export default function EditDialog({
	user,
	open,
	onOpenChange,
}: EditDialogProps) {
	const updateUser = useUpdateUser();
	const { data: roles, isLoading: rolesLoading } = useRoleOptions();

	const defaults = (): UpdateUserFormData => ({
		firstname: user.profile?.firstname ?? "",
		lastname: user.profile?.lastname ?? "",
		email: user.email,
		// A user may legitimately have no role — POST /user allows a null
		// role_id, so an owner can create an account before deciding what it
		// does. (Self-registration no longer does: opening a store makes the
		// registrant its owner.)
		role_id: user.role?.id ?? null,
	});

	const form = useForm<UpdateUserFormData>({
		resolver: zodResolver(updateUserSchema),
		defaultValues: defaults(),
	});

	const handleOpenChange = (nextOpen: boolean) => {
		if (nextOpen) {
			form.reset(defaults());
		}

		onOpenChange(nextOpen);
	};

	const handleUpdateUser = (data: UpdateUserFormData) => {
		updateUser.mutate(
			{ id: user.id, ...data },
			{
				onSuccess: () => onOpenChange(false),
				onError: (error) => console.error("Update user failed:", error),
			},
		);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-sm">
				<form onSubmit={form.handleSubmit(handleUpdateUser)}>
					<DialogHeader>
						<DialogTitle>Edit User</DialogTitle>
						<DialogDescription>
							Update this user&apos;s details and role.
						</DialogDescription>
					</DialogHeader>
					<FieldGroup>
						<Field>
							<Label htmlFor={`edit-lastname-${user.id}`}>Last Name</Label>
							<Input
								id={`edit-lastname-${user.id}`}
								placeholder="Enter last name"
								{...form.register("lastname")}
							/>
							<FieldError errors={[form.formState.errors.lastname]} />
						</Field>
						<Field>
							<Label htmlFor={`edit-firstname-${user.id}`}>First Name</Label>
							<Input
								id={`edit-firstname-${user.id}`}
								placeholder="Enter first name"
								{...form.register("firstname")}
							/>
							<FieldError errors={[form.formState.errors.firstname]} />
						</Field>
						<Field>
							<Label htmlFor={`edit-email-${user.id}`}>Email Address</Label>
							<Input
								id={`edit-email-${user.id}`}
								placeholder="Enter email"
								{...form.register("email")}
							/>
							<FieldError errors={[form.formState.errors.email]} />
						</Field>
						<Field>
							<Label htmlFor={`edit-role-${user.id}`}>Role</Label>
							<Controller
								control={form.control}
								name="role_id"
								render={({ field }) => (
									<Select
										value={field.value ? String(field.value) : NO_ROLE}
										onValueChange={(value) =>
											field.onChange(value === NO_ROLE ? null : Number(value))
										}
									>
										<SelectTrigger id={`edit-role-${user.id}`}>
											<SelectValue
												placeholder={
													rolesLoading ? "Loading roles..." : "Select a role"
												}
											/>
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={NO_ROLE}>No role</SelectItem>
											{roles?.data.map((role) => (
												<SelectItem key={role.id} value={String(role.id)}>
													{role.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							<FieldError errors={[form.formState.errors.role_id]} />
						</Field>
					</FieldGroup>
					<DialogFooter>
						<DialogClose
							render={
								<Button variant="outline" disabled={updateUser.isPending}>
									Cancel
								</Button>
							}
						/>
						<Button type="submit" disabled={updateUser.isPending}>
							{updateUser.isPending ? "Saving..." : "Save changes"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
