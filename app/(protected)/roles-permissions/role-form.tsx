"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useCreateRole, usePermissions, useUpdateRole } from "@/hooks/use-role";
import { CreateRoleFormData, createRoleSchema, slugify } from "@/schemas";
import {
	PermissionGroupResponse,
	PermissionResponse,
	RoleResponse,
} from "@/types";

/** Wide-tracked uppercase captions — the voice of a printed queue stub. */
const CAPTION =
	"text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground";
const LABEL = "text-xs tracking-[0.02em] text-muted-foreground";

/** The four grid columns. Anything else is a special action. */
const ACTIONS = ["create", "update", "delete", "view"] as const;

type Action = (typeof ACTIONS)[number];

function isCrudAction(action: string): action is Action {
	return (ACTIONS as readonly string[]).includes(action);
}

/** Title-cases a module slug for display: `branches` → `Branches`. */
function moduleLabel(name: string): string {
	return name.charAt(0).toUpperCase() + name.slice(1);
}

type Props = {
	/** Absent when creating. */
	role?: RoleResponse;
	isLoadingRole?: boolean;
};

/**
 * One form for both creating and editing a role.
 *
 * A system role's permissions are editable but its identity is not — the
 * seeder matches on slug, so renaming one would orphan it and re-create a
 * duplicate on the next `db:seed`. The name and slug inputs are therefore
 * disabled rather than hidden, so it is clear *why* they cannot be changed.
 */
export default function RoleForm({ role, isLoadingRole }: Props) {
	const router = useRouter();
	const createRole = useCreateRole();
	const updateRole = useUpdateRole();
	const { data: permissionData, isLoading } = usePermissions();

	const isEdit = !!role;
	const isSystem = role?.is_system ?? false;
	const pending = createRole.isPending || updateRole.isPending;

	// Once the slug has been edited by hand, stop overwriting it from the name.
	const [slugTouched, setSlugTouched] = useState(false);

	const form = useForm<CreateRoleFormData>({
		resolver: zodResolver(createRoleSchema),
		defaultValues: { name: "", slug: "", permissions: [] },
	});

	// The role arrives from a query, so it is absent on the first render.
	useEffect(() => {
		if (!role) return;

		form.reset({
			name: role.name,
			slug: role.slug,
			permissions: role.permissions?.map((permission) => permission.id) ?? [],
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [role?.id, role?.permissions?.length]);

	const groups: PermissionGroupResponse[] = useMemo(
		() => permissionData?.data ?? [],
		[permissionData],
	);

	/**
	 * The grid is sparse — a module only offers the actions the catalogue
	 * actually seeds for it, so `reports` has a view cell and nothing else.
	 */
	const cellFor = (
		group: PermissionGroupResponse,
		action: Action,
	): PermissionResponse | undefined =>
		group.permissions.find((permission) => permission.action === action);

	const specialActions = useMemo(
		() =>
			groups.flatMap((group) =>
				group.permissions
					.filter((permission) => !isCrudAction(permission.action))
					.map((permission) => ({ group, permission })),
			),
		[groups],
	);

	/** Everything in the catalogue is grantable, so 100% is reachable. */
	const totalGrantable = useMemo(
		() => groups.reduce((total, group) => total + group.permissions.length, 0),
		[groups],
	);

	const selected = form.watch("permissions");
	const isSelected = (id: number) => selected.includes(id);

	const toggle = (id: number, checked: boolean) => {
		const next = checked
			? [...selected, id]
			: selected.filter((value) => value !== id);

		form.setValue("permissions", next, { shouldValidate: true });
	};

	/** Grants (or clears) one action across every module that offers it. */
	const toggleColumn = (action: Action, checked: boolean) => {
		const ids = groups
			.map((group) => cellFor(group, action)?.id)
			.filter((id): id is number => id !== undefined);

		const next = checked
			? Array.from(new Set([...selected, ...ids]))
			: selected.filter((id) => !ids.includes(id));

		form.setValue("permissions", next, { shouldValidate: true });
	};

	const columnState = (action: Action) => {
		const ids = groups
			.map((group) => cellFor(group, action)?.id)
			.filter((id): id is number => id !== undefined);

		if (ids.length === 0) return false;

		return ids.every((id) => selected.includes(id));
	};

	const onSubmit = (data: CreateRoleFormData) => {
		const done = () => router.push("/roles-permissions");

		if (!isEdit) {
			createRole.mutate(data, { onSuccess: done });

			return;
		}

		// Sending name or slug for a system role is refused by the API, so the
		// payload carries permissions alone.
		updateRole.mutate(
			isSystem
				? { id: role.id, permissions: data.permissions }
				: { id: role.id, ...data },
			{ onSuccess: done },
		);
	};

	if (isLoadingRole) {
		return (
			<div className="p-6 pt-0">
				<p className="text-sm text-muted-foreground">Loading role…</p>
			</div>
		);
	}

	return (
		<form
			onSubmit={form.handleSubmit(onSubmit)}
			className="flex flex-1 flex-col gap-6 p-6 pt-0"
		>
			<div>
				<h1 className="text-2xl tracking-[-0.02em]">
					{isEdit ? role.name : "New role"}
					{isSystem ? (
						<Badge variant="secondary" className="ml-3 align-middle">
							System role
						</Badge>
					) : null}
				</h1>
				<Breadcrumb className="mt-1">
					<BreadcrumbList>
						<BreadcrumbItem className="hidden md:block">
							<BreadcrumbLink render={<Link href="/roles-permissions" />}>
								Roles &amp; permissions
							</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator className="hidden md:block" />
						<BreadcrumbItem>
							<BreadcrumbPage>
								{isEdit
									? "Choose what this role can do."
									: "Name it, then choose what it can do."}
							</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<section>
				<div className="mb-4">
					<h2 className={CAPTION}>Role</h2>
				</div>
				{isSystem ? (
					<p className="mb-4 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
						This is a seeded role. Its permissions can be changed, but its name
						and slug cannot — the seeder finds it by slug, and renaming it would
						create a duplicate. Note that re-running{" "}
						<code className="font-mono text-xs">db:seed</code> resets these
						permissions to the template.
					</p>
				) : null}
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
					<Field className="sm:col-span-3">
						<Label htmlFor="role-name" className={LABEL}>
							Name
						</Label>
						<Controller
							control={form.control}
							name="name"
							render={({ field }) => (
								<Input
									id="role-name"
									placeholder="Window cashier"
									disabled={isSystem}
									value={field.value}
									onChange={(event) => {
										field.onChange(event);

										if (!slugTouched && !isEdit) {
											form.setValue("slug", slugify(event.target.value), {
												shouldValidate: true,
											});
										}
									}}
								/>
							)}
						/>
						<FieldError errors={[form.formState.errors.name]} />
					</Field>

					<Field className="sm:col-span-3">
						<Label htmlFor="role-slug" className={LABEL}>
							Slug
						</Label>
						<Controller
							control={form.control}
							name="slug"
							render={({ field }) => (
								<Input
									id="role-slug"
									placeholder="window-cashier"
									disabled={isSystem}
									value={field.value}
									onChange={(event) => {
										setSlugTouched(true);
										field.onChange(event);
									}}
								/>
							)}
						/>
						<p className="text-sm text-muted-foreground">
							Lowercase, no spaces. Generated from the name.
						</p>
						<FieldError errors={[form.formState.errors.slug]} />
					</Field>
				</div>
			</section>

			<section className="border-t border-border pt-6">
				<div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
					<h2 className={CAPTION}>Permissions</h2>
					<p className="text-sm tabular-nums text-muted-foreground">
						{selected.length} of {totalGrantable} granted
					</p>
				</div>

				{isLoading ? (
					<p className="text-sm text-muted-foreground">Loading permissions…</p>
				) : (
					<div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
						<table className="w-full min-w-[40rem] border-collapse text-left">
							<caption className="sr-only">
								What this role can do in each module
							</caption>

							<thead>
								<tr className="border-b border-border">
									<th
										scope="col"
										className="sticky left-0 bg-card px-5 py-3 align-bottom"
									>
										<span className={CAPTION}>Permission</span>
									</th>
									{ACTIONS.map((action) => (
										<th
											key={action}
											scope="col"
											className="w-28 border-l border-border px-4 py-3 text-center align-bottom"
										>
											<span className={CAPTION}>{action}</span>
											{/* Grants this action across every module at once. */}
											<span className="mt-2 flex justify-center">
												<Checkbox
													checked={columnState(action)}
													onCheckedChange={(checked) =>
														toggleColumn(action, checked === true)
													}
													aria-label={`Grant ${action} on all modules`}
												/>
											</span>
										</th>
									))}
								</tr>
							</thead>

							<tbody>
								{groups.map((group) => (
									<tr
										key={group.id}
										className="border-b border-border last:border-b-0 hover:bg-muted/40"
									>
										<th
											scope="row"
											className="sticky left-0 bg-card px-5 py-3.5 text-left font-normal"
										>
											<span className="text-sm">{moduleLabel(group.name)}</span>
											<span className="mt-0.5 block text-sm text-muted-foreground">
												{group.description}
											</span>
										</th>
										{ACTIONS.map((action) => {
											const permission = cellFor(group, action);

											return (
												<td
													key={action}
													className="border-l border-border px-4 py-3.5"
												>
													<span className="flex justify-center">
														{permission ? (
															<Checkbox
																checked={isSelected(permission.id)}
																onCheckedChange={(checked) =>
																	toggle(permission.id, checked === true)
																}
																aria-label={`${action} ${group.name}`}
															/>
														) : (
															/* This module has no such action — an
															   em-dash reads as "not applicable" where an
															   unchecked box would read as "not granted". */
															<span
																aria-hidden
																className="text-sm text-muted-foreground/60"
															>
																—
															</span>
														)}
													</span>
												</td>
											);
										})}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}

				{specialActions.length > 0 && (
					<div className="mt-6">
						<h3 className={CAPTION}>Special actions</h3>
						<p className="mt-1 text-sm text-muted-foreground">
							Capabilities that are not create, update, delete or view.
						</p>

						<div className="mt-3 grid gap-3 sm:grid-cols-2">
							{specialActions.map(({ group, permission }) => (
								<label
									key={permission.id}
									className="flex items-start gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
								>
									<Checkbox
										checked={isSelected(permission.id)}
										onCheckedChange={(checked) =>
											toggle(permission.id, checked === true)
										}
										aria-label={permission.name}
									/>
									<span>
										<span className="block text-sm">
											{moduleLabel(group.name)} · {permission.action}
										</span>
										<span className="mt-0.5 block text-sm text-muted-foreground">
											{permission.description}
										</span>
									</span>
								</label>
							))}
						</div>
					</div>
				)}
			</section>

			<div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-5">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					nativeButton={false}
					render={<Link href="/roles-permissions" />}
				>
					Cancel
				</Button>
				<Button type="submit" size="sm" disabled={pending}>
					{pending
						? "Saving…"
						: isEdit
							? "Save changes"
							: "Create role"}
				</Button>
			</div>
		</form>
	);
}
