"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

import { useUpdateUserStatus } from "@/hooks/use-user";
import { ACCOUNT_STATUS_OPTIONS } from "@/lib/user-status";
import { UpdateUserStatusFormData, updateUserStatusSchema } from "@/schemas";
import { AccountStatus } from "@/types";

interface UpdateStatusDialogProps {
	user: {
		id: number;
		status: AccountStatus;
	};
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export default function UpdateStatusDialog({
	user,
	open,
	onOpenChange,
}: UpdateStatusDialogProps) {
	const updateStatus = useUpdateUserStatus();

	const form = useForm<UpdateUserStatusFormData>({
		resolver: zodResolver(updateUserStatusSchema),
		defaultValues: {
			id: user.id,
			status: user.status,
		},
	});

	const handleDialogOpenChange = (nextOpen: boolean) => {
		if (nextOpen) {
			form.reset({
				id: user.id,
				status: user.status,
			});
		}

		onOpenChange(nextOpen);
	};

	const handleUpdateStatus = (data: UpdateUserStatusFormData) => {
		updateStatus.mutate(data, {
			onSuccess: () => {
				onOpenChange(false);

				form.reset({
					id: user.id,
					status: data.status,
				});
			},
			onError: (error) => {
				console.error("Update user status failed:", error);
			},
		});
	};

	return (
		<Dialog open={open} onOpenChange={handleDialogOpenChange}>
			<DialogContent className="sm:max-w-sm">
				<form
					onSubmit={form.handleSubmit(handleUpdateStatus)}
					className="space-y-6"
				>
					<DialogHeader>
						<DialogTitle>Update User Status</DialogTitle>

						<DialogDescription>
							Select the new status for this user.
						</DialogDescription>
					</DialogHeader>

					<FieldGroup>
						<Field>
							<Label htmlFor={`status-${user.id}`}>Status</Label>

							<Controller
								name="status"
								control={form.control}
								render={({ field }) => (
									<Select value={field.value} onValueChange={field.onChange}>
										<SelectTrigger id={`status-${user.id}`}>
											<SelectValue placeholder="Select a status" />
										</SelectTrigger>

										<SelectContent>
											{ACCOUNT_STATUS_OPTIONS.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>

							{form.formState.errors.status && (
								<p className="text-sm text-destructive">
									{form.formState.errors.status.message}
								</p>
							)}
						</Field>
					</FieldGroup>

					<DialogFooter>
						<DialogClose
							render={
								<Button
									type="button"
									variant="outline"
									disabled={updateStatus.isPending}
								>
									Cancel
								</Button>
							}
						/>

						<Button type="submit" disabled={updateStatus.isPending}>
							{updateStatus.isPending ? "Saving..." : "Save changes"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
