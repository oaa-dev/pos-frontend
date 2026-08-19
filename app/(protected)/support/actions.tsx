"use client";

import { CheckCircle2, MessageSquare, MoreHorizontal } from "lucide-react";
import { useState } from "react";

import Can from "@/components/can";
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
import { useUpdateSupportTicket } from "@/hooks/use-support";
import { SupportTicketResponse } from "@/types";

import TicketThreadDialog from "./ticket-thread-dialog";

export default function Actions({ ticket }: { ticket: SupportTicketResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [threadOpen, setThreadOpen] = useState(false);

	const update = useUpdateSupportTicket();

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

					<DropdownMenuItem onClick={() => openDialog(setThreadOpen)}>
						<MessageSquare />
						Open conversation
					</DropdownMenuItem>

					{/* Cosmetic: `support.update` is enforced on the route, and
					    SupportTicketPolicy refuses it to anyone without
					    `stores.view` — which no customer can hold. */}
					<Can permission="support.update">
						{ticket.status === "resolved" ? (
							<DropdownMenuItem
								onClick={() => {
									setMenuOpen(false);
									update.mutate({ id: ticket.id, status: "in_progress" });
								}}
							>
								<MessageSquare />
								Reopen
							</DropdownMenuItem>
						) : (
							<DropdownMenuItem
								onClick={() => {
									setMenuOpen(false);
									update.mutate({ id: ticket.id, status: "resolved" });
								}}
							>
								<CheckCircle2 />
								Mark resolved
							</DropdownMenuItem>
						)}
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<TicketThreadDialog
				ticketId={ticket.id}
				open={threadOpen}
				onOpenChange={setThreadOpen}
			/>
		</>
	);
}
