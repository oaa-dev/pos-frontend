"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, UserPlus } from "lucide-react";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
	useAssignBranchUser,
	useBranch,
	useUnassignBranchUser,
} from "@/hooks/use-branch";
import { useCreateUser, useUsers } from "@/hooks/use-user";
import { useRoleOptions } from "@/hooks/use-role";
import { TinderaAccountFormData, tinderaAccountSchema } from "@/schemas";
import { BranchResponse } from "@/types";

type Props = {
	branch: BranchResponse;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export default function AssignTinderaDialog({
	branch,
	open,
	onOpenChange,
}: Props) {
	const [selected, setSelected] = useState<string>("");

	// Fetch the branch fresh: the table row carries users_count but not the
	// users themselves.
	const { data: detail, isLoading } = useBranch(open ? branch.id : 0);

	// Scoped to the branch's own store. `users` is global — membership lives on
	// `store_users` — so an unfiltered list offers every customer's staff, and
	// the API refuses those anyway.
	const { data: users } = useUsers({
		page: 1,
		perPage: 100,
		sort: "name",
		storeId: branch.store_id,
	});

	const { data: roles } = useRoleOptions();
	const assign = useAssignBranchUser();
	const unassign = useUnassignBranchUser();
	const createUser = useCreateUser();

	const assigned = detail?.data.users ?? [];
	const assignedIds = new Set(assigned.map((user) => user.id));
	const assignable = (users?.data ?? []).filter(
		(user) => !assignedIds.has(user.id),
	);

	// Roles are global and fixed, but ids are not stable across a reseed, so
	// this resolves by slug rather than hardcoding one.
	const tinderaRoleId = roles?.data.find((role) => role.slug === "tindera")?.id;

	const form = useForm<TinderaAccountFormData>({
		resolver: zodResolver(tinderaAccountSchema),
		defaultValues: { firstname: "", lastname: "", email: "", phone_number: "" },
	});


	const createAndAssign = (data: TinderaAccountFormData) => {
		createUser.mutate(
			{
				store_id: branch.store_id,
				firstname: data.firstname,
				lastname: data.lastname,
				email: data.email,
				phone_number: data.phone_number || undefined,
				role_id: tinderaRoleId,
			},
			{
				// Chained rather than atomic: if the assign fails the account
				// still exists and is attached to the store, so it is
				// recoverable from Users Management rather than lost.
				onSuccess: (created) =>
					assign.mutate(
						{ branchId: branch.id, userId: created.data.id },
						{
							onSuccess: () =>
								form.reset({
									firstname: "",
									lastname: "",
									email: "",
									phone_number: "",
								}),
						},
					),
			},
		);
	};

	const creating = createUser.isPending || assign.isPending;

	// Cleared on close rather than in an effect — setState inside an effect
	// cascades a render, and the dialog already owns this transition.
	const handleOpenChange = (next: boolean) => {
		if (!next) {
			setSelected("");
			form.reset({ firstname: "", lastname: "", email: "", phone_number: "" });
		}

		onOpenChange(next);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Manage Tindera</DialogTitle>
					<DialogDescription>
						Staff assigned to {branch.name}. A tindera only sees the branches
						she is assigned to.
					</DialogDescription>
				</DialogHeader>

				<FieldGroup>
					<Field>
						<Label>Currently assigned</Label>
						{isLoading ? (
							<p className="text-muted-foreground text-sm">Loading...</p>
						) : assigned.length === 0 ? (
							<p className="text-muted-foreground text-sm">
								No one is assigned to this branch yet.
							</p>
						) : (
							<ul className="divide-y rounded-md border">
								{assigned.map((user) => (
									<li
										key={user.id}
										className="flex items-center justify-between gap-2 px-3 py-2"
									>
										<div>
											<p className="text-sm">{user.name}</p>
											<p className="text-muted-foreground text-xs">
												{user.email}
											</p>
										</div>
										<Button
											type="button"
											variant="ghost"
											className="h-8 w-8 p-0"
											disabled={unassign.isPending}
											onClick={() =>
												unassign.mutate({
													branchId: branch.id,
													userId: user.id,
												})
											}
										>
											<span className="sr-only">Remove</span>
											<Trash2 className="h-4 w-4" />
										</Button>
									</li>
								))}
							</ul>
						)}
					</Field>

					<Tabs defaultValue="existing">
						<TabsList className="w-full">
							<TabsTrigger value="existing">Existing account</TabsTrigger>
							<TabsTrigger value="new">New account</TabsTrigger>
						</TabsList>

						<TabsContent value="existing" className="pt-3">
							<Field>
								<Label htmlFor="assign-user">Assign staff</Label>
								<div className="flex gap-2">
									{/* Base UI hands back null when the selection is cleared. */}
									<Select
										value={selected}
										onValueChange={(value) => setSelected(value ?? "")}
									>
										<SelectTrigger id="assign-user" className="flex-1">
											<SelectValue
												placeholder={
													assignable.length === 0
														? "No unassigned staff in this store"
														: "Select a user"
												}
											/>
										</SelectTrigger>
										<SelectContent>
											{assignable.map((user) => (
												<SelectItem key={user.id} value={String(user.id)}>
													{user.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<Button
										type="button"
										disabled={!selected || assign.isPending}
										onClick={() =>
											assign.mutate(
												{ branchId: branch.id, userId: Number(selected) },
												{ onSuccess: () => setSelected("") },
											)
										}
									>
										<UserPlus /> Assign
									</Button>
								</div>
							</Field>
						</TabsContent>

						<TabsContent value="new" className="pt-3">
							<div className="space-y-3">
								<div className="grid gap-3 sm:grid-cols-2">
									<Field>
										<Label htmlFor="firstname">First name</Label>
										<Input id="firstname" {...form.register("firstname")} />
										<FieldError errors={[form.formState.errors.firstname]} />
									</Field>
									<Field>
										<Label htmlFor="lastname">Last name</Label>
										<Input id="lastname" {...form.register("lastname")} />
										<FieldError errors={[form.formState.errors.lastname]} />
									</Field>
								</div>
								<Field>
									<Label htmlFor="email">Email</Label>
									<Input id="email" type="email" {...form.register("email")} />
									<FieldError errors={[form.formState.errors.email]} />
								</Field>
								<Field>
									<Label htmlFor="phone_number">Phone</Label>
									<Input
										id="phone_number"
										placeholder="09XXXXXXXXX"
										{...form.register("phone_number")}
									/>
									<FieldError errors={[form.formState.errors.phone_number]} />
								</Field>

								<p className="text-muted-foreground text-xs">
									She signs in with the default password and is asked to change
									it. The account is created in this branch&apos;s store and
									assigned here straight away.
								</p>

								<Button
									type="button"
									className="w-full"
									disabled={creating || !tinderaRoleId}
									onClick={form.handleSubmit(createAndAssign)}
								>
									<UserPlus />
									{creating ? "Creating..." : "Create and assign"}
								</Button>
							</div>
						</TabsContent>
					</Tabs>
				</FieldGroup>

				<DialogFooter>
					<DialogClose render={<Button variant="outline">Done</Button>} />
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
