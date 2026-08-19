"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useFormStore } from "@/hooks/use-form-store";
import { useCreateSupportTicket } from "@/hooks/use-support";
import { SupportTicketFormData, supportTicketSchema } from "@/schemas";

const EMPTY: SupportTicketFormData = {
	subject: "",
	body: "",
	category: "bug",
	priority: "normal",
};

const CATEGORIES = [
	{ value: "bug", label: "Something is broken" },
	{ value: "question", label: "Question" },
	{ value: "billing", label: "Billing" },
	{ value: "feature", label: "Feature request" },
];

const PRIORITIES = [
	{ value: "low", label: "Low" },
	{ value: "normal", label: "Normal" },
	{ value: "high", label: "Urgent" },
];

type Props = {
	/** Uncontrolled when a trigger is given, controlled when `open` is. */
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export default function TicketFormDialog({
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;

	// The store comes from the session, not the form. The API validates it
	// against `store_users` regardless, so offering a picker would only expose
	// a field nobody may change.
	const { storeId } = useFormStore();
	const createTicket = useCreateSupportTicket();

	const form = useForm<SupportTicketFormData>({
		resolver: zodResolver(supportTicketSchema),
		defaultValues: EMPTY,
	});

	// Re-seeded each time it opens rather than only on mount: the dialog stays
	// mounted between openings, so a half-typed report from last time would
	// otherwise still be sitting there.
	useEffect(() => {
		if (!open) return;

		form.reset(EMPTY);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open]);

	const close = (next: boolean) => {
		if (isControlled) {
			onOpenChange?.(next);
		} else {
			setInternalOpen(next);
		}
	};

	const onSubmit = (data: SupportTicketFormData) => {
		if (!storeId) return;

		createTicket.mutate(
			{ ...data, store_id: storeId },
			{ onSuccess: () => close(false) },
		);
	};

	return (
		<Dialog open={open} onOpenChange={close}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>Report a problem</DialogTitle>
						<DialogDescription>
							Tell us what happened and we will reply here. Include what you
							were doing when it went wrong — that is usually what makes it
							findable.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
						<Field>
							<Label htmlFor="subject">What is wrong?</Label>
							<Input
								id="subject"
								placeholder="Receipt printer will not cut"
								{...form.register("subject")}
							/>
							<FieldError errors={[form.formState.errors.subject]} />
						</Field>

						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<Label htmlFor="category">Type</Label>
								<Controller
									control={form.control}
									name="category"
									render={({ field }) => (
										<Select
											value={field.value}
											onValueChange={(value) => field.onChange(value ?? "bug")}
										>
											<SelectTrigger id="category" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{CATEGORIES.map((option) => (
													<SelectItem key={option.value} value={option.value}>
														{option.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}
								/>
							</Field>

							<Field>
								<Label htmlFor="priority">How urgent?</Label>
								<Controller
									control={form.control}
									name="priority"
									render={({ field }) => (
										<Select
											value={field.value}
											onValueChange={(value) => field.onChange(value ?? "normal")}
										>
											<SelectTrigger id="priority" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{PRIORITIES.map((option) => (
													<SelectItem key={option.value} value={option.value}>
														{option.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}
								/>
							</Field>
						</div>

						<Field>
							<Label htmlFor="body">What happened?</Label>
							<Textarea
								id="body"
								rows={6}
								placeholder="I pressed Charge and the receipt printed but did not cut..."
								{...form.register("body")}
							/>
							<FieldError errors={[form.formState.errors.body]} />
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={createTicket.isPending || !storeId}>
							{createTicket.isPending ? "Sending..." : "Send to support"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
