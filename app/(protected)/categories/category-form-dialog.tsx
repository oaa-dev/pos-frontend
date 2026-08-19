"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

import StoreFormField from "@/components/store-form-field";
import { useFormStore } from "@/hooks/use-form-store";
import { useCategoryOptions, useCreateCategory, useUpdateCategory } from "@/hooks/use-catalogue";
import { CategoryFormData, categorySchema } from "@/schemas";
import { CategoryResponse } from "@/types";

/** Base UI selects cannot hold a null value, so "no parent" needs a sentinel. */
const NO_PARENT = "none";

/**
 * Every category that sits at or beneath `rootId`.
 *
 * A category cannot be its own parent, and it cannot be re-parented under one
 * of its own descendants either — that detaches the whole subtree from the
 * root. The server validates this too; the picker only stops the user reaching
 * a refusal they cannot interpret.
 */
function descendantIds(all: CategoryResponse[], rootId: number): Set<number> {
	const blocked = new Set<number>([rootId]);
	let grew = true;

	while (grew) {
		grew = false;

		for (const candidate of all) {
			if (
				candidate.parent_id !== null &&
				blocked.has(candidate.parent_id) &&
				!blocked.has(candidate.id)
			) {
				blocked.add(candidate.id);
				grew = true;
			}
		}
	}

	return blocked;
}

type Props = {
	category?: CategoryResponse;
	/** Uncontrolled when a trigger is given, controlled when `open` is. */
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export default function CategoryFormDialog({
	category,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;

	const isEdit = !!category;
	const { storeId, setStoreId, canSelectStore } = useFormStore(category?.store_id);

	const { data } = useCategoryOptions(storeId);
	const createCategory = useCreateCategory();
	const updateCategory = useUpdateCategory();
	const pending = createCategory.isPending || updateCategory.isPending;

	const parentOptions = useMemo(() => {
		const all = data?.data ?? [];

		if (!category) return all;

		const blocked = descendantIds(all, category.id);

		return all.filter((option) => !blocked.has(option.id));
	}, [data, category]);

	const form = useForm<CategoryFormData>({
		resolver: zodResolver(categorySchema),
		defaultValues: {
			name: category?.name ?? "",
			parent_id: category?.parent_id ? String(category.parent_id) : NO_PARENT,
		},
	});

	useEffect(() => {
		if (!open) return;

		form.reset({
			name: category?.name ?? "",
			parent_id: category?.parent_id ? String(category.parent_id) : NO_PARENT,
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, category?.id]);

	const setOpen = (next: boolean) => {
		if (!next) setStoreId(undefined);

		if (isControlled) {
			onOpenChange?.(next);
		} else {
			setInternalOpen(next);
		}
	};

	const onSubmit = (data: CategoryFormData) => {
		if (!storeId) return;

		const payload = {
			store_id: storeId,
			name: data.name,
			// The slug is derived server-side from the name.
			parent_id: data.parent_id === NO_PARENT ? null : Number(data.parent_id),
		};

		const onSuccess = () => setOpen(false);

		if (isEdit) {
			updateCategory.mutate({ id: category.id, ...payload }, { onSuccess });
		} else {
			createCategory.mutate(payload, { onSuccess });
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="sm:max-w-md">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>
							{isEdit ? "Edit Category" : "Add New Category"}
						</DialogTitle>
						<DialogDescription>
							{isEdit
								? "Rename this category or move it under another."
								: "Group products so the till and the reports read cleanly."}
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
							<Label htmlFor="name">Name</Label>
							<Input
								id="name"
								placeholder="e.g. Inuming Malamig"
								{...form.register("name")}
							/>
							<FieldError errors={[form.formState.errors.name]} />
						</Field>
						<Field>
							<Label htmlFor="parent_id">Parent category</Label>
							<Controller
								control={form.control}
								name="parent_id"
								render={({ field }) => (
									<Select
										value={field.value}
										onValueChange={(next) => field.onChange(next ?? NO_PARENT)}
									>
										<SelectTrigger id="parent_id" className="w-full">
											<SelectValue placeholder="No parent" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={NO_PARENT}>No parent</SelectItem>
											{parentOptions.map((option) => (
												<SelectItem key={option.id} value={String(option.id)}>
													{option.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							<FieldError errors={[form.formState.errors.parent_id]} />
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
