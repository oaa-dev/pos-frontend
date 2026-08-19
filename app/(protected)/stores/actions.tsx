"use client";

import { useState } from "react";
import { MoreHorizontal, PenBox, UserPlus, XCircle } from "lucide-react";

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
import { useCloseStore } from "@/hooks/use-store-management";
import { StoreResponse } from "@/types";

import AddOwnerDialog from "./add-owner-dialog";
import StoreFormDialog from "./store-form-dialog";

export default function Actions({ store }: { store: StoreResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [ownerOpen, setOwnerOpen] = useState(false);
	const [closeOpen, setCloseOpen] = useState(false);

	const close = useCloseStore();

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
					<Can permission="stores.update">
						<DropdownMenuItem onClick={() => openDialog(setEditOpen)}>
							<PenBox />
							Edit Store
						</DropdownMenuItem>
						{/* A store has exactly one owner, so this is offered only
						    while it has none — the API refuses a second. */}
						{store.owner ? null : (
							<DropdownMenuItem onClick={() => openDialog(setOwnerOpen)}>
								<UserPlus />
								Add Login Account
							</DropdownMenuItem>
						)}
					</Can>
					<Can permission="stores.delete">
						<DropdownMenuItem
							variant="destructive"
							onClick={() => openDialog(setCloseOpen)}
						>
							<XCircle />
							Close Store
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<StoreFormDialog store={store} open={editOpen} onOpenChange={setEditOpen} />

			<AddOwnerDialog store={store} open={ownerOpen} onOpenChange={setOwnerOpen} />

			<ConfirmDialog
				open={closeOpen}
				onOpenChange={setCloseOpen}
				title={`Close ${store.name}?`}
				// Says what actually happens rather than "Are you sure?".
				description="It disappears from this list. Its data is kept and nothing is erased."
				confirmLabel="Close store"
				pending={close.isPending}
				onConfirm={() =>
					close.mutate(store.id, { onSuccess: () => setCloseOpen(false) })
				}
			/>
		</>
	);
}
