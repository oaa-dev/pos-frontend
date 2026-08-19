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
import { useDeleteDiscountType } from "@/hooks/use-discount";
import { DiscountTypeResponse } from "@/types";

import DiscountFormDialog from "./discount-form-dialog";

export default function Actions({ discount }: { discount: DiscountTypeResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);

	const remove = useDeleteDiscountType();

	// Close the dropdown first, then open the dialog once it has released focus.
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
					<Can permission="discount-types.update">
						<DropdownMenuItem onClick={() => openDialog(setEditOpen)}>
							<PenBox />
							Edit Discount
						</DropdownMenuItem>
					</Can>
					{/* A statutory row is refused by the API, so it is not offered. */}
					{discount.is_system ? null : (
						<Can permission="discount-types.delete">
							<DropdownMenuItem
								variant="destructive"
								onClick={() => {
									setMenuOpen(false);
									remove.mutate(discount.id);
								}}
							>
								<Trash2 />
								Retire Discount
							</DropdownMenuItem>
						</Can>
					)}
				</DropdownMenuContent>
			</DropdownMenu>

			<DiscountFormDialog
				discount={discount}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>
		</>
	);
}
