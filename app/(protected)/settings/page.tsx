"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Can from "@/components/can";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
	useDeleteStoreLogo,
	useStoreSettings,
	useUpdateStoreSettings,
	useUploadStoreLogo,
} from "@/hooks/use-store-settings";
import { StoreSettingsFormData, storeSettingsSchema } from "@/schemas";
import StoreLogoField from "@/components/store-logo-field";

/**
 * The shop's own record — the tenant, not a branch of it.
 *
 * `slug` and `status` are absent because the API refuses them: the slug is the
 * one globally unique handle a store has, and status is suspension, which is
 * billing's to set. Neither is hidden here to be re-added later; the backend
 * has nowhere to put them.
 */
export default function SettingsPage() {
	const { data, isLoading } = useStoreSettings();
	const update = useUpdateStoreSettings();
	const uploadLogo = useUploadStoreLogo();
	const deleteLogo = useDeleteStoreLogo();

	const store = data?.data;

	// Typed from the schema, not from the API request shape: the schema is
	// what validates, so deriving the form type the other way round leaves
	// `resolver` and `useForm<T>` free to disagree.
	const form = useForm<StoreSettingsFormData>({
		resolver: zodResolver(storeSettingsSchema),
		defaultValues: { name: "", description: "", owner_name: "", phone: "" },
	});

	// The form mounts before the fetch resolves, so the values arrive after
	// first render and have to be pushed in rather than passed as defaults.
	useEffect(() => {
		if (store) {
			form.reset({
				name: store.name,
				description: store.description ?? "",
				owner_name: store.owner_name ?? "",
				phone: store.phone ?? "",
			});
		}
	}, [store, form]);

	const onSubmit = (values: StoreSettingsFormData) =>
		// An empty string means "cleared", not "unset" — send null so the API
		// nulls the column instead of storing a blank.
		update.mutate({
			name: values.name,
			description: values.description || null,
			owner_name: values.owner_name || null,
			phone: values.phone || null,
		});

	return (
		<>
			<div className="flex flex-1 flex-col gap-4 p-6 pt-0">
			<div>
				<h1 className="text-2xl">Store Settings</h1>
				<p className="text-muted-foreground text-sm">
					Your business details. These appear on receipts and in the sidebar.
				</p>
			</div>

			<Card className="max-w-2xl">
				<CardHeader>
					<CardTitle>{store?.name ?? "Your store"}</CardTitle>
					<CardDescription>
						{store ? `Handle: ${store.slug}` : "Loading your store…"}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6">
					{store ? (
						<Can
							permission="settings.update"
							fallback={
								<StoreLogoField
									name={store.name}
									logoUrl={store.logo_url}
									onUpload={() => undefined}
									onRemove={() => undefined}
								/>
							}
						>
							<StoreLogoField
								name={store.name}
								logoUrl={store.logo_url}
								uploading={uploadLogo.isPending}
								removing={deleteLogo.isPending}
								onUpload={(logo) => uploadLogo.mutate(logo)}
								onRemove={() => deleteLogo.mutate()}
							/>
						</Can>
					) : null}

					{isLoading ? (
						<div className="grid gap-4">
							<Skeleton className="h-9 w-full" />
							<Skeleton className="h-9 w-full" />
							<Skeleton className="h-9 w-full" />
						</div>
					) : (
						<form onSubmit={form.handleSubmit(onSubmit)}>
							<FieldGroup>
								<Field>
									<FieldLabel htmlFor="name">Store name</FieldLabel>
									<Can
										permission="settings.update"
										fallback={
											<Input id="name" value={store?.name ?? ""} readOnly />
										}
									>
										<Input id="name" {...form.register("name")} />
									</Can>
								</Field>

								<Field>
									<FieldLabel htmlFor="owner_name">Owner</FieldLabel>
									<Can
										permission="settings.update"
										fallback={
											<Input
												id="owner_name"
												value={store?.owner_name ?? ""}
												readOnly
											/>
										}
									>
										<Input id="owner_name" {...form.register("owner_name")} />
									</Can>
								</Field>

								<Field>
									<FieldLabel htmlFor="phone">Phone</FieldLabel>
									<Can
										permission="settings.update"
										fallback={
											<Input id="phone" value={store?.phone ?? ""} readOnly />
										}
									>
										<Input id="phone" {...form.register("phone")} />
									</Can>
								</Field>

								{/* A settings.view-only holder sees the values and no way to
								    submit them — the API would 403 the PATCH anyway. */}
								<Can permission="settings.update">
									<Field>
										<Button type="submit" disabled={update.isPending}>
											{update.isPending ? "Saving…" : "Save changes"}
										</Button>
									</Field>
								</Can>
							</FieldGroup>
						</form>
					)}
				</CardContent>
			</Card>
			</div>
		</>
	);
}
