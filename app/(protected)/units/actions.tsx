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
import { useDeleteUnit } from "@/hooks/use-catalogue";
import { UnitResponse } from "@/types";

import UnitFormDialog from "./unit-form-dialog";

export default function Actions({ unit }: { unit: UnitResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [retireOpen, setRetireOpen] = useState(false);

	const remove = useDeleteUnit();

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
					<Can permission="units.update">
						<DropdownMenuItem onClick={() => openDialog(setEditOpen)}>
							<PenBox />
							Edit Unit
						</DropdownMenuItem>
					</Can>
					<Can permission="units.delete">
						<DropdownMenuItem
							variant="destructive"
							onClick={() => openDialog(setRetireOpen)}
						>
							<Trash2 />
							Retire Unit
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<UnitFormDialog unit={unit} open={editOpen} onOpenChange={setEditOpen} />

			<ConfirmDialog
				open={retireOpen}
				onOpenChange={setRetireOpen}
				title={`Retire ${unit.name}?`}
				description="Products already sold in this unit keep it — it just stops being offered on new ones."
				confirmLabel="Retire"
				pending={remove.isPending}
				onConfirm={() => remove.mutate(unit.id, { onSuccess: () => setRetireOpen(false) })}
			/>
		</>
	);
}
