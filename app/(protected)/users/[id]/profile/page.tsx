"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	ArrowLeftIcon,
	CameraIcon,
	LoaderCircleIcon,
	Trash2Icon,
	UserRoundIcon,
} from "lucide-react";
import { toast } from "sonner";

import ImageCropDialog, {
	imageUploadError,
} from "@/components/image-crop-dialog";
import AddressFields, {
	type AddressValue,
	EMPTY_ADDRESS,
	isAddressComplete,
} from "@/components/address-fields";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	useDeleteUserPhoto,
	useResetUserPassword,
	useUpdateUser,
	useUpdateUserProfile,
	useUploadUserPhoto,
	useUser,
} from "@/hooks/use-user";
import {
	changePasswordSchema,
	type ChangePasswordFormData,
	updateBasicDetailsSchema,
	type UpdateBasicDetailsFormData,
} from "@/schemas";
import { useAuthStore } from "@/stores/authStore";

type AddressFormData = {
	address: AddressValue;
};

function toAddress(value: AddressValue | undefined): AddressValue {
	return value ? { ...value } : { ...EMPTY_ADDRESS };
}

function initials(firstname?: string, lastname?: string): string {
	const value = [firstname, lastname]
		.filter(Boolean)
		.map((part) => part![0])
		.join("")
		.toUpperCase();

	return value || "U";
}

export default function ProfilePage() {
	const params = useParams<{ id: string }>();
	const userId = Number(params.id);
	const canUpdate = useAuthStore((state) =>
		state.hasPermission("users.update"),
	);

	const { data: user, isLoading, isError } = useUser(userId);
	const updateUser = useUpdateUser();
	const updateProfile = useUpdateUserProfile();
	const resetPassword = useResetUserPassword();
	const uploadPhoto = useUploadUserPhoto();
	const deletePhoto = useDeleteUserPhoto();

	const photoInput = useRef<HTMLInputElement>(null);
	const [addressError, setAddressError] = useState<string>();
	const [cropSource, setCropSource] = useState<File>();

	const basicForm = useForm<UpdateBasicDetailsFormData>({
		resolver: zodResolver(updateBasicDetailsSchema),
		defaultValues: {
			firstname: "",
			lastname: "",
			birthdate: "",
			email: "",
			phone_number: "",
		},
	});

	const addressForm = useForm<AddressFormData>({
		defaultValues: { address: { ...EMPTY_ADDRESS } },
	});

	const passwordForm = useForm<ChangePasswordFormData>({
		resolver: zodResolver(changePasswordSchema),
		defaultValues: {
			new_password: "",
			new_password_confirmation: "",
		},
	});

	useEffect(() => {
		if (!user) return;

		basicForm.reset({
			firstname: user.profile?.firstname ?? "",
			lastname: user.profile?.lastname ?? "",
			birthdate: user.profile?.birthdate ?? "",
			email: user.email,
			phone_number: user.phone_number ?? "",
		});

		addressForm.reset({
			address: toAddress(
				user.profile?.address
					? {
							region_id: user.profile.address.region_id,
							province_id: user.profile.address.province_id,
							city_id: user.profile.address.city_id,
							barangay_id: user.profile.address.barangay_id,
							address_line: user.profile.address.address_line ?? "",
							postal_code: user.profile.address.postal_code ?? "",
						}
					: undefined,
			),
		});
	}, [addressForm, basicForm, user]);

	if (!Number.isInteger(userId) || userId < 1) {
		return (
			<div className="p-6">
				<p className="text-destructive">Invalid user profile URL.</p>
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="flex min-h-72 items-center justify-center">
				<LoaderCircleIcon className="text-muted-foreground size-6 animate-spin" />
			</div>
		);
	}

	if (isError || !user) {
		return (
			<div className="flex min-h-72 flex-col items-center justify-center gap-3 p-6 text-center">
				<UserRoundIcon className="text-muted-foreground size-10" />
				<div>
					<h1 className="text-xl font-medium">User profile not found</h1>
					<p className="text-muted-foreground mt-1 text-sm">
						The account may have been removed or belongs to another store.
					</p>
				</div>
				<Button
					variant="outline"
					nativeButton={false}
					render={<Link href="/users">Back to users</Link>}
				/>
			</div>
		);
	}

	const firstname = user.profile?.firstname;
	const lastname = user.profile?.lastname;
	const displayName =
		[firstname, lastname].filter(Boolean).join(" ") || user.name;
	const pendingPhoto = uploadPhoto.isPending || deletePhoto.isPending;

	const saveBasic = (values: UpdateBasicDetailsFormData) => {
		updateUser.mutate({
			id: userId,
			firstname: values.firstname,
			lastname: values.lastname,
			birthdate: values.birthdate || null,
			email: values.email,
			phone_number: values.phone_number || null,
		});
	};

	const saveAddress = ({ address }: AddressFormData) => {
		if (!isAddressComplete(address)) {
			setAddressError(
				"Select a region, city, and barangay before saving the address.",
			);
			return;
		}

		setAddressError(undefined);
		updateProfile.mutate({
			id: userId,
			address: {
				region_id: address.region_id!,
				province_id: address.province_id,
				city_id: address.city_id!,
				barangay_id: address.barangay_id!,
				address_line: address.address_line || null,
				postal_code: address.postal_code || null,
				type: "primary",
				is_default: true,
			},
		});
	};

	const changePassword = (values: ChangePasswordFormData) => {
		resetPassword.mutate(
			{ id: userId, ...values },
			{ onSuccess: () => passwordForm.reset() },
		);
	};

	const choosePhoto = (file?: File) => {
		if (!file) return;

		const error = imageUploadError(file);
		if (error) {
			toast.error(error);
			return;
		}

		setCropSource(file);
	};

	return (
		<>
			<div className="flex flex-1 flex-col gap-6 p-6 pt-0">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<Button
							variant="ghost"
							size="sm"
							className="-ml-3 mb-2"
							nativeButton={false}
							render={<Link href="/users" />}
						>
							<ArrowLeftIcon />
							Back to users
						</Button>
						<h1 className="text-2xl tracking-[-0.02em]">User profile</h1>
						<p className="text-muted-foreground mt-1 text-sm">
							Manage this account&apos;s details, address, password, and photo.
						</p>
					</div>
					<Badge variant={user.status === "active" ? "default" : "secondary"}>
						{user.status}
					</Badge>
				</div>

				<div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
					<Card className="lg:sticky lg:top-6">
						<CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
							<Avatar className="size-32">
								{user.profile?.photo_url ? (
									<AvatarImage
										src={user.profile?.photo_url}
										alt={displayName}
									/>
								) : null}
								<AvatarFallback className="text-2xl">
									{initials(firstname, lastname)}
								</AvatarFallback>
							</Avatar>

							<div className="min-w-0">
								<p className="truncate font-medium">{displayName}</p>
								<p className="text-muted-foreground truncate text-sm">
									{user.email}
								</p>
								{user.phone_number ? (
									<p className="text-muted-foreground text-sm">
										{user.phone_number}
									</p>
								) : null}
							</div>

							<div className="flex flex-wrap justify-center gap-2">
								<input
									ref={photoInput}
									type="file"
									accept="image/jpeg,image/png,image/webp"
									className="sr-only"
									onChange={(event) => {
										choosePhoto(event.currentTarget.files?.[0]);
										event.currentTarget.value = "";
									}}
								/>
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={!canUpdate || pendingPhoto}
									onClick={() => photoInput.current?.click()}
								>
									{uploadPhoto.isPending ? (
										<LoaderCircleIcon className="animate-spin" />
									) : (
										<CameraIcon />
									)}
									{user?.profile?.photo_url ? "Replace photo" : "Upload photo"}
								</Button>
								{user?.profile?.photo_url ? (
									<Button
										type="button"
										variant="ghost"
										size="sm"
										disabled={!canUpdate || pendingPhoto}
										onClick={() => deletePhoto.mutate(userId)}
									>
										<Trash2Icon />
										Remove
									</Button>
								) : null}
							</div>
							<p className="text-muted-foreground text-xs">
								JPEG, PNG, or WebP - maximum 10 MB
							</p>
						</CardContent>
					</Card>

					<Tabs defaultValue="basic" className="min-w-0">
						<TabsList
							variant="line"
							className="w-full justify-start overflow-x-auto"
						>
							<TabsTrigger value="basic">Basic details</TabsTrigger>
							<TabsTrigger value="address">Address</TabsTrigger>
							<TabsTrigger value="password">Change password</TabsTrigger>
						</TabsList>

						<TabsContent value="basic" className="pt-5">
							<Card>
								<CardHeader>
									<CardTitle>Basic details</CardTitle>
								</CardHeader>
								<CardContent>
									<form onSubmit={basicForm.handleSubmit(saveBasic)}>
										<FieldGroup>
											<div className="grid gap-4 sm:grid-cols-2">
												<Field>
													<FieldLabel htmlFor="firstname">
														First name
													</FieldLabel>
													<Input
														id="firstname"
														disabled={!canUpdate}
														{...basicForm.register("firstname")}
													/>
													<FieldError
														errors={[basicForm.formState.errors.firstname]}
													/>
												</Field>
												<Field>
													<FieldLabel htmlFor="lastname">Last name</FieldLabel>
													<Input
														id="lastname"
														disabled={!canUpdate}
														{...basicForm.register("lastname")}
													/>
													<FieldError
														errors={[basicForm.formState.errors.lastname]}
													/>
												</Field>
											</div>
											<Field>
												<FieldLabel htmlFor="birthdate">Birthdate</FieldLabel>
												<Input
													id="birthdate"
													type="date"
													className="max-w-xs"
													disabled={!canUpdate}
													{...basicForm.register("birthdate")}
												/>
												<FieldError
													errors={[basicForm.formState.errors.birthdate]}
												/>
											</Field>
											<div className="grid gap-4 sm:grid-cols-2">
												<Field>
													<FieldLabel htmlFor="email">Email</FieldLabel>
													<Input
														id="email"
														type="email"
														disabled={!canUpdate}
														{...basicForm.register("email")}
													/>
													<FieldError
														errors={[basicForm.formState.errors.email]}
													/>
												</Field>
												<Field>
													<FieldLabel htmlFor="phone_number">
														Phone number
													</FieldLabel>
													<Input
														id="phone_number"
														type="tel"
														disabled={!canUpdate}
														{...basicForm.register("phone_number")}
													/>
													<FieldError
														errors={[basicForm.formState.errors.phone_number]}
													/>
												</Field>
											</div>
										</FieldGroup>
										<div className="mt-6 flex justify-end gap-2 border-t pt-5">
											<Button
												type="button"
												variant="ghost"
												disabled={!canUpdate || updateUser.isPending}
												onClick={() => basicForm.reset()}
											>
												Discard
											</Button>
											<Button
												type="submit"
												disabled={!canUpdate || updateUser.isPending}
											>
												{updateUser.isPending ? "Saving..." : "Save details"}
											</Button>
										</div>
									</form>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="address" className="pt-5">
							<Card>
								<CardHeader>
									<CardTitle>Address</CardTitle>
								</CardHeader>
								<CardContent>
									<form onSubmit={addressForm.handleSubmit(saveAddress)}>
										<fieldset disabled={!canUpdate}>
											<Controller
												control={addressForm.control}
												name="address"
												render={({ field }) => (
													<AddressFields
														value={field.value}
														onChange={field.onChange}
														error={addressError}
													/>
												)}
											/>
										</fieldset>
										<div className="mt-6 flex justify-end gap-2 border-t pt-5">
											<Button
												type="button"
												variant="ghost"
												disabled={!canUpdate || updateProfile.isPending}
												onClick={() => {
													setAddressError(undefined);
													addressForm.reset();
												}}
											>
												Discard
											</Button>
											<Button
												type="submit"
												disabled={!canUpdate || updateProfile.isPending}
											>
												{updateProfile.isPending ? "Saving..." : "Save address"}
											</Button>
										</div>
									</form>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="password" className="pt-5">
							<Card>
								<CardHeader>
									<CardTitle>Change password</CardTitle>
									<p className="text-muted-foreground text-sm">
										Set a new password for {displayName}. It must contain at
										least 8 characters.
									</p>
								</CardHeader>
								<CardContent>
									<form
										onSubmit={passwordForm.handleSubmit(changePassword)}
										className="max-w-md"
									>
										<FieldGroup>
											<Field>
												<FieldLabel htmlFor="new_password">
													New password
												</FieldLabel>
												<Input
													id="new_password"
													type="password"
													autoComplete="new-password"
													disabled={!canUpdate}
													{...passwordForm.register("new_password")}
												/>
												<FieldError
													errors={[passwordForm.formState.errors.new_password]}
												/>
											</Field>
											<Field>
												<FieldLabel htmlFor="new_password_confirmation">
													Confirm new password
												</FieldLabel>
												<Input
													id="new_password_confirmation"
													type="password"
													autoComplete="new-password"
													disabled={!canUpdate}
													{...passwordForm.register(
														"new_password_confirmation",
													)}
												/>
												<FieldError
													errors={[
														passwordForm.formState.errors
															.new_password_confirmation,
													]}
												/>
											</Field>
										</FieldGroup>
										<div className="mt-6 flex justify-end border-t pt-5">
											<Button
												type="submit"
												disabled={!canUpdate || resetPassword.isPending}
											>
												{resetPassword.isPending
													? "Changing..."
													: "Change password"}
											</Button>
										</div>
									</form>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</div>
			</div>

			{cropSource ? (
				<ImageCropDialog
					file={cropSource}
					title="Crop profile photo"
					onCancel={() => setCropSource(undefined)}
					onCrop={async (cropped) => {
						await uploadPhoto.mutateAsync({ id: userId, photo: cropped });
						setCropSource(undefined);
					}}
				/>
			) : null}
		</>
	);
}
