"use client";

import { useState } from "react";
import Link from "next/link";
import {
	MoreHorizontal,
	PenBox,
	ShieldCheck,
	UserCircleIcon,
} from "lucide-react";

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

import { toAccountStatus } from "@/lib/user-status";
import { UserResponse } from "@/types";
import EditDialog from "./edit-dialog";
import Can from "@/components/can";
import UpdateStatusDialog from "./update-status-dialog";

interface ActionsProps {
	user: UserResponse;
}

export default function Actions({ user }: ActionsProps) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [statusDialogOpen, setStatusDialogOpen] = useState(false);
	const [editDialogOpen, setEditDialogOpen] = useState(false);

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

						<DropdownMenuItem
							render={
								<Link href={`/users/${user.id}/profile`}>
									<UserCircleIcon />
									Show / Update Profile
								</Link>
							}
						/>
					</DropdownMenuGroup>

					<DropdownMenuSeparator />

					<Can permission="users.update">
						<DropdownMenuItem onClick={() => openDialog(setEditDialogOpen)}>
							<PenBox />
							Edit User
						</DropdownMenuItem>

						<DropdownMenuItem onClick={() => openDialog(setStatusDialogOpen)}>
							<ShieldCheck />
							Update Status
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<EditDialog
				user={user}
				open={editDialogOpen}
				onOpenChange={setEditDialogOpen}
			/>

			<UpdateStatusDialog
				user={{ id: user.id, status: toAccountStatus(user.status) }}
				open={statusDialogOpen}
				onOpenChange={setStatusDialogOpen}
			/>
		</>
	);
}
