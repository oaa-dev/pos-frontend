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
import { Field, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { useCategoryOptions, useCreateCategory } from "@/hooks/use-catalogue";
import { useFormStore } from "@/hooks/use-form-store";

type Props = {
	/** Called with the new category's id so the caller can select it. */
	onCreated: (categoryId: number) => void;
};

/**
 * Categories are only ever needed while encoding a product, so this lives
 * beside the dropdown rather than on a page of its own — you notice the
 * category is missing at the exact moment you need it.
 */
export default function CategoryQuickAdd({ onCreated }: Props) {
	const [open, setOpen] = useState(false);
	const [name, setName] = useState("");
	const [parentId, setParentId] = useState<string>("");

	const { storeId } = useFormStore();
	const { data: categories } = useCategoryOptions(storeId);
	const createCategory = useCreateCategory();

	const close = () => {
		setName("");
		setParentId("");
		setOpen(false);
	};

	const submit = () => {
		if (!name.trim()) return;

		if (!storeId) return;

		createCategory.mutate(
			{
				store_id: storeId,
				name: name.trim(),
				// The slug is derived server-side from the name.
				parent_id: parentId ? Number(parentId) : null,
			},
			{
				onSuccess: (response) => {
					onCreated(response.data.id);
					close();
				},
			},
		);
	};

	return (
		<>
			<Button
				type="button"
				variant="outline"
				size="icon"
				aria-label="Add category"
				onClick={() => setOpen(true)}
			>
				<PlusIcon />
			</Button>

			<Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
				<DialogContent className="sm:max-w-sm">
					<DialogHeader>
						<DialogTitle>New Category</DialogTitle>
						<DialogDescription>
							Group products for filtering and reports — Inumin, Delata,
							Softdrinks.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
						<Field>
							<Label htmlFor="category-name">Name</Label>
							<Input
								id="category-name"
								placeholder="e.g. Inuming Malamig"
								value={name}
								onChange={(event) => setName(event.target.value)}
								onKeyDown={(event) => {
									// Enter saves; this dialog is nested inside the product
									// form, so it must never bubble up and submit that.
									if (event.key !== "Enter") return;
									event.preventDefault();
									event.stopPropagation();
									submit();
								}}
							/>
						</Field>

						<Field>
							<Label htmlFor="category-parent">Parent (optional)</Label>
							<Select
								value={parentId}
								onValueChange={(value) => setParentId(value ?? "")}
							>
								<SelectTrigger id="category-parent">
									<SelectValue placeholder="Top level" />
								</SelectTrigger>
								<SelectContent>
									{categories?.data.map((category) => (
										<SelectItem key={category.id} value={String(category.id)}>
											{category.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button
							type="button"
							disabled={!name.trim() || createCategory.isPending}
							onClick={submit}
						>
							{createCategory.isPending ? "Saving..." : "Create"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
}
