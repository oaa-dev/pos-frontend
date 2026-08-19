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
import { Field, FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProductFormData, productSchema } from "@/schemas";
import {
	useCreateProduct,
	useDeleteProductImage,
	useUpdateProduct,
	useUploadProductImage,
} from "@/hooks/use-product";
import { useCategoryOptions, useUnitOptions } from "@/hooks/use-catalogue";
import StoreFormField from "@/components/store-form-field";
import { useFormStore } from "@/hooks/use-form-store";
import { ProductResponse } from "@/types";
import CategoryQuickAdd from "./category-quick-add";
import Can from "@/components/can";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CameraIcon, LoaderCircleIcon, PackageIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import ImageCropDialog, { imageUploadError } from "@/components/image-crop-dialog";

type Props = {
	product?: ProductResponse;
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

function toFormValues(product?: ProductResponse): ProductFormData {
	return {
		name: product?.name ?? "",
		category_id: product?.category_id ?? null,
		base_unit_id: product?.base_unit_id ?? 0,
		is_perishable: product?.is_perishable ?? false,
		is_favorite: product?.is_favorite ?? false,
		favorite_sort: product?.favorite_sort ?? 0,
		status: product?.status ?? "active",
	};
}

/** A heading for a run of related fields. */
function SectionLabel({ children }: { children: React.ReactNode }) {
	return (
		<p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
			{children}
		</p>
	);
}

/**
 * A switch with the explanation beside it rather than only a label.
 *
 * Four bare toggles told you their names and nothing about what they do —
 * "perishable" and "track stock" both sound like inventory settings, and only
 * one of them changes how stock is drawn.
 */
function SwitchRow({
	id,
	label,
	hint,
	checked,
	onCheckedChange,
	children,
}: {
	id: string;
	label: string;
	hint: string;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	children?: React.ReactNode;
}) {
	return (
		<div className="flex items-center justify-between gap-4 rounded-md border p-3">
			<div className="min-w-0">
				<Label htmlFor={id}>{label}</Label>
				<p className="text-muted-foreground mt-0.5 text-xs">{hint}</p>
			</div>
			<div className="flex shrink-0 items-center gap-3">
				{children}
				<Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
			</div>
		</div>
	);
}

export default function ProductFormDialog({
	product,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;
	const isEdit = !!product;
	const { storeId, setStoreId, canSelectStore } = useFormStore(product?.store_id);

	const { data: units } = useUnitOptions();
	// Re-scoped when the store changes: categories belong to a store, so the
	// previous store's list is not offerable against the new one.
	const { data: categories } = useCategoryOptions(storeId);
	const createProduct = useCreateProduct();
	const updateProduct = useUpdateProduct();
	const uploadImage = useUploadProductImage();
	const deleteImage = useDeleteProductImage();
	const imageInput = useRef<HTMLInputElement>(null);
	const [image, setImage] = useState<File>();
	const [cropSource, setCropSource] = useState<File>();
	const pending =
		createProduct.isPending || updateProduct.isPending || uploadImage.isPending;

	const form = useForm<ProductFormData>({
		resolver: zodResolver(productSchema),
		defaultValues: toFormValues(product),
	});

	const isFavorite = useWatch({
		control: form.control,
		name: "is_favorite",
	});

	useEffect(() => {
		if (open) form.reset(toFormValues(product));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, product?.id]);

	const setOpen = (next: boolean) => {
		if (!next) {
			setImage(undefined);
			setCropSource(undefined);
			setStoreId(undefined);
		}
		if (isControlled) onOpenChange?.(next);
		else setInternalOpen(next);
	};

	const onSubmit = async (data: ProductFormData) => {
		let productWasCreated = false;

		try {
			const payload = { ...data, store_id: storeId! };

			const saved = isEdit
				? await updateProduct.mutateAsync({ id: product.id, ...payload })
				: await createProduct.mutateAsync(payload);

			productWasCreated = !isEdit;

			if (image) {
				await uploadImage.mutateAsync({ id: saved.data.id, image });
			}

			setOpen(false);
		} catch {
			// Do not leave a successful create form open after only its image
			// failed, or submitting again would create a duplicate product.
			if (productWasCreated) setOpen(false);
		}
	};

	return (
		<>
			<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
				<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
					<DialogHeader>
						<DialogTitle>
							{isEdit ? "Edit Product" : "Add New Product"}
						</DialogTitle>
						<DialogDescription>
							Stock is held in the base unit. How it is sold — sachet, strip,
							box, with their prices and barcodes — is set up separately under
							Selling Units.
						</DialogDescription>
					</DialogHeader>

					{/* --- What it is ------------------------------------------------ */}
					<div className="space-y-3">
						<SectionLabel>Details</SectionLabel>

						<div className="flex flex-col gap-3 rounded-lg border bg-muted/20 p-4 sm:flex-row sm:items-center">
							<Avatar className="size-20 rounded-lg">
								{product?.image_url ? (
									<AvatarImage
										src={product.image_url}
										alt={product.name}
										className="rounded-lg"
									/>
								) : null}
								<AvatarFallback className="rounded-lg">
									<PackageIcon className="size-8" />
								</AvatarFallback>
							</Avatar>
							<div className="min-w-0 space-y-2">
								<input
									ref={imageInput}
									type="file"
									accept="image/jpeg,image/png,image/webp"
									className="sr-only"
									onChange={(event) => {
										const file = event.currentTarget.files?.[0];
										event.currentTarget.value = "";

										if (!file) return;

										const error = imageUploadError(file);
										if (error) {
											toast.error(error);
											return;
										}

										setCropSource(file);
									}}
								/>
								<div className="flex flex-wrap gap-2">
									<Button
										type="button"
										variant="outline"
										size="sm"
										disabled={pending}
										onClick={() => imageInput.current?.click()}
									>
										{uploadImage.isPending ? (
											<LoaderCircleIcon className="animate-spin" />
										) : (
											<CameraIcon />
										)}
										{product?.image_url ? "Replace image" : "Choose image"}
									</Button>
									{isEdit && product.image_url ? (
										<Button
											type="button"
											variant="ghost"
											size="sm"
											disabled={deleteImage.isPending}
											onClick={() => deleteImage.mutate(product.id)}
										>
											<Trash2Icon />
											Remove
										</Button>
									) : null}
								</div>
								<p className="text-muted-foreground truncate text-xs">
									{image?.name ?? "JPEG, PNG, or WebP - maximum 10 MB"}
								</p>
							</div>
						</div>

						{canSelectStore ? (
							<StoreFormField
								value={storeId}
								onChange={(next) => {
									setStoreId(next);
									// The category list belonged to the previous store.
									form.setValue("category_id", null);
								}}
								disabled={isEdit}
							/>
						) : null}

						<Field>
							<Label htmlFor="name">Product name</Label>
							<Input
								id="name"
								placeholder="e.g. Kopiko Blanca 3-in-1"
								{...form.register("name")}
							/>
							<FieldError errors={[form.formState.errors.name]} />
						</Field>

						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<Label htmlFor="category_id">Category</Label>
								<Controller
									control={form.control}
									name="category_id"
									render={({ field }) => (
										<div className="flex gap-2">
											<Select
												value={field.value ? String(field.value) : ""}
												onValueChange={(value) =>
													field.onChange(value ? Number(value) : null)
												}
											>
												<SelectTrigger id="category_id" className="flex-1">
													<SelectValue placeholder="Uncategorised" />
												</SelectTrigger>
												<SelectContent>
													{categories?.data.map((category) => (
														<SelectItem
															key={category.id}
															value={String(category.id)}
														>
															{category.name}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
											{/* Selects the new one straight away — you only open
											    this because the one you wanted is missing. */}
											<Can permission="products.update">
												<CategoryQuickAdd onCreated={field.onChange} />
											</Can>
										</div>
									)}
								/>
							</Field>

							<Field>
								<Label htmlFor="base_unit_id">Base unit</Label>
								<Controller
									control={form.control}
									name="base_unit_id"
									render={({ field }) => (
										<Select
											value={field.value ? String(field.value) : ""}
											onValueChange={(value) =>
												field.onChange(value ? Number(value) : 0)
											}
										>
											<SelectTrigger id="base_unit_id">
												<SelectValue placeholder="Select base unit" />
											</SelectTrigger>
											<SelectContent>
												{units?.data.map((unit) => (
													<SelectItem key={unit.id} value={String(unit.id)}>
														{unit.name} ({unit.abbreviation})
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}
								/>
								<p className="text-muted-foreground text-xs">
									What stock is counted in. Cannot be changed once there are
									movements.
								</p>
								<FieldError errors={[form.formState.errors.base_unit_id]} />
							</Field>
						</div>
					</div>

					{/* --- How it behaves -------------------------------------------- */}
					<div className="space-y-3">
						<SectionLabel>Behaviour</SectionLabel>

						<Controller
							control={form.control}
							name="is_perishable"
							render={({ field }) => (
								<SwitchRow
									id="is_perishable"
									label="Perishable"
									hint="Has an expiry date. Stock is drawn earliest-expiry-first."
									checked={field.value ?? false}
									onCheckedChange={field.onChange}
								/>
							)}
						/>

					</div>

					{/* --- Where it shows -------------------------------------------- */}
					<div className="space-y-3">
						<SectionLabel>On the till</SectionLabel>

						<Controller
							control={form.control}
							name="is_favorite"
							render={({ field }) => (
								<SwitchRow
									id="is_favorite"
									label="Quick button"
									hint="Shows on the POS grid — one tile per selling unit."
									checked={field.value ?? false}
									onCheckedChange={field.onChange}
								>
									{/* Only meaningful once it is on the grid. */}
									{isFavorite ? (
										<div className="flex items-center gap-2">
											<Label htmlFor="favorite_sort" className="text-xs">
												Order
											</Label>
											<Input
												id="favorite_sort"
												type="number"
												min={0}
												className="w-16"
												{...form.register("favorite_sort", {
													valueAsNumber: true,
												})}
											/>
										</div>
									) : null}
								</SwitchRow>
							)}
						/>

						<Field>
							<Label htmlFor="status">Status</Label>
							<Controller
								control={form.control}
								name="status"
								render={({ field }) => (
									<Select
										value={field.value ?? "active"}
										onValueChange={(value) => field.onChange(value ?? "active")}
									>
										<SelectTrigger id="status" className="sm:w-48">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="active">Active</SelectItem>
											<SelectItem value="inactive">Inactive</SelectItem>
										</SelectContent>
									</Select>
								)}
							/>
							<p className="text-muted-foreground text-xs">
								Inactive keeps the history but takes it off the POS.
							</p>
						</Field>
					</div>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={pending || !storeId}>
							{pending
								? "Saving..."
								: isEdit
									? "Save changes"
									: "Create product"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
			</Dialog>

			{cropSource ? (
				<ImageCropDialog
					file={cropSource}
					title="Crop product image"
					onCancel={() => setCropSource(undefined)}
					onCrop={(cropped) => {
						setImage(cropped);
						setCropSource(undefined);
					}}
				/>
			) : null}
		</>
	);
}
