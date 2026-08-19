"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useReplyToSupportTicket, useSupportTicket } from "@/hooks/use-support";

type Props = {
	ticketId: number | undefined;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export default function TicketThreadDialog({ ticketId, open, onOpenChange }: Props) {
	const [body, setBody] = useState("");

	const { data, isLoading } = useSupportTicket(open ? ticketId : undefined);
	const reply = useReplyToSupportTicket();

	const ticket = data?.data;

	const send = () => {
		if (!ticketId || !body.trim()) return;

		reply.mutate({ id: ticketId, body }, { onSuccess: () => setBody("") });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>{ticket?.subject ?? "Ticket"}</DialogTitle>
					<DialogDescription>
						{ticket?.store?.name ? `${ticket.store.name} · ` : ""}
						{ticket?.reporter?.name ?? "Unknown reporter"} · {ticket?.created_at ?? ""}
					</DialogDescription>
				</DialogHeader>

				{isLoading || !ticket ? (
					<p className="text-muted-foreground py-8 text-center text-sm">Loading...</p>
				) : (
					<div className="space-y-4">
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="secondary">{ticket.category_label}</Badge>
							<Badge variant={ticket.priority === "high" ? "destructive" : "outline"}>
								{ticket.priority_label}
							</Badge>

							{/* Status lives in the row's actions menu, not here. Two
							    controls doing the same thing is how they drift apart. */}
							<Badge variant="outline" className="ml-auto">
								{ticket.status_label}
							</Badge>
						</div>

						<div className="bg-muted/40 rounded-md p-3 text-sm whitespace-pre-wrap">
							{ticket.body}
						</div>

						{ticket.attachment_url ? (
							<a
								href={ticket.attachment_url}
								target="_blank"
								rel="noreferrer"
								className="text-primary block text-xs underline"
							>
								View attachment
							</a>
						) : null}

						<div className="space-y-3">
							{ticket.replies?.length ? (
								ticket.replies.map((item) => (
									<div key={item.id} className="border-l-2 pl-3">
										<div className="text-muted-foreground text-xs">
											{/* Null once the account is deleted; the reply stays. */}
											{item.author?.name ?? "Deleted account"} · {item.created_at}
										</div>
										<div className="text-sm whitespace-pre-wrap">{item.body}</div>
									</div>
								))
							) : (
								<p className="text-muted-foreground text-sm">No replies yet.</p>
							)}
						</div>

						<div className="space-y-2">
							<Textarea
								rows={3}
								value={body}
								placeholder="Write a reply..."
								onChange={(event) => setBody(event.target.value)}
							/>
							<div className="flex justify-end">
								<Button onClick={send} disabled={reply.isPending || !body.trim()}>
									{reply.isPending ? "Sending..." : "Send reply"}
								</Button>
							</div>
						</div>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
