"use client";

import { useState } from "react";
import { MoreHorizontal, PenBox } from "lucide-react";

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
import { SupplierResponse } from "@/types";
import SupplierFormDialog from "./supplier-form-dialog";

export default function Actions({ supplier }: { supplier: SupplierResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);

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
					{/* GroupLabel needs a Group parent or the menu will not render. */}
					<DropdownMenuGroup>
						<DropdownMenuLabel>Actions</DropdownMenuLabel>
					</DropdownMenuGroup>
					<DropdownMenuSeparator />
					<Can permission="suppliers.update">
						<DropdownMenuItem
							onClick={() => {
								setMenuOpen(false);
								setTimeout(() => setEditOpen(true), 0);
							}}
						>
							<PenBox />
							Edit supplier
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<SupplierFormDialog
				supplier={supplier}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>
		</>
	);
}
