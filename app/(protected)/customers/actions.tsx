"use client";

import { useState } from "react";
import { HandCoinsIcon, MoreHorizontal, PenBox } from "lucide-react";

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
import { CustomerResponse } from "@/types";
import CustomerFormDialog from "./customer-form-dialog";
import CollectPaymentDialog from "./collect-payment-dialog";

export default function Actions({ customer }: { customer: CustomerResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [collectOpen, setCollectOpen] = useState(false);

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
					{/* GroupLabel needs a Group parent, or the menu will not render. */}
					<DropdownMenuGroup>
						<DropdownMenuLabel>Actions</DropdownMenuLabel>
					</DropdownMenuGroup>
					<DropdownMenuSeparator />
					<Can permission="credit.collect">
						<DropdownMenuItem onClick={() => openDialog(setCollectOpen)}>
							<HandCoinsIcon />
							Record payment
						</DropdownMenuItem>
					</Can>
					<Can permission="customers.update">
						<DropdownMenuItem onClick={() => openDialog(setEditOpen)}>
							<PenBox />
							Edit customer
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<CustomerFormDialog
				customer={customer}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>

			<CollectPaymentDialog
				customer={customer}
				open={collectOpen}
				onOpenChange={setCollectOpen}
			/>
		</>
	);
}
