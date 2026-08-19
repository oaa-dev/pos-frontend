"use client";

import { useState } from "react";
import { MoreHorizontal, PenBox, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import Can from "@/components/can";
import ConfirmDialog from "@/components/confirm-dialog";
import { useDeleteCategory } from "@/hooks/use-catalogue";
import { CategoryResponse } from "@/types";

import CategoryFormDialog from "./category-form-dialog";

export default function Actions({ category }: { category: CategoryResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [retireOpen, setRetireOpen] = useState(false);

	const remove = useDeleteCategory();

	const openDialog = (setOpen: (open: boolean) => void) => {
		setMenuOpen(false);
		setTimeout(() => setOpen(true), 0);
	};

	return (
		<>
			<DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
				<DropdownMenuTrigger
					render={
						<Button type="button" variant="ghost" className="h-8 w-8 p-0">
							<span className="sr-only">Open menu</span>
							<MoreHorizontal className="h-4 w-4" />
						</Button>
					}
				/>
				<DropdownMenuContent align="end" className="w-56">
					<DropdownMenuGroup>
						<DropdownMenuLabel>Actions</DropdownMenuLabel>
					</DropdownMenuGroup>
					<DropdownMenuSeparator />
					<Can permission="categories.update">
						<DropdownMenuItem onClick={() => openDialog(setEditOpen)}>
							<PenBox />
							Edit Category
						</DropdownMenuItem>
					</Can>
					<Can permission="categories.delete">
						<DropdownMenuItem
							variant="destructive"
							onClick={() => openDialog(setRetireOpen)}
						>
							<Trash2 />
							Retire Category
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<CategoryFormDialog
				category={category}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>

			<ConfirmDialog
				open={retireOpen}
				onOpenChange={setRetireOpen}
				title={`Retire ${category.name}?`}
				description="The API refuses while sub-categories remain. Products already filed here keep the category."
				confirmLabel="Retire"
				pending={remove.isPending}
				onConfirm={() =>
					remove.mutate(category.id, { onSuccess: () => setRetireOpen(false) })
				}
			/>
		</>
	);
}
