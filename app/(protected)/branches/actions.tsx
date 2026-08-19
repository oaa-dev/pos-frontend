"use client";

import { useState } from "react";
import { MoreHorizontal, PenBox, UsersIcon } from "lucide-react";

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

import { BranchResponse } from "@/types";
import BranchFormDialog from "./branch-form-dialog";
import Can from "@/components/can";
import AssignTinderaDialog from "./assign-tindera-dialog";

export default function Actions({ branch }: { branch: BranchResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [assignOpen, setAssignOpen] = useState(false);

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
					<Can permission="branches.update">
						<DropdownMenuItem onClick={() => openDialog(setEditOpen)}>
							<PenBox />
							Edit Branch
						</DropdownMenuItem>
						<DropdownMenuItem onClick={() => openDialog(setAssignOpen)}>
							<UsersIcon />
							Manage Tindera
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<BranchFormDialog
				branch={branch}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>

			<AssignTinderaDialog
				branch={branch}
				open={assignOpen}
				onOpenChange={setAssignOpen}
			/>
		</>
	);
}
