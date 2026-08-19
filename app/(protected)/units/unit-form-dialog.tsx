"use client";

import { useEffect, useState } from "react";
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
	DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { UnitFormData, unitSchema } from "@/schemas";
import { useCreateUnit, useUpdateUnit } from "@/hooks/use-catalogue";
import { UnitResponse } from "@/types";

type Props = {
	unit?: UnitResponse;
	/** Uncontrolled when a trigger is given, controlled when `open` is. */
	trigger?: React.ReactElement;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export default function UnitFormDialog({
	unit,
	trigger,
	open: controlledOpen,
	onOpenChange,
}: Props) {
	const [internalOpen, setInternalOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : internalOpen;

	const isEdit = !!unit;
	const createUnit = useCreateUnit();
	const updateUnit = useUpdateUnit();
	const pending = createUnit.isPending || updateUnit.isPending;

	const form = useForm<UnitFormData>({
		resolver: zodResolver(unitSchema),
		defaultValues: {
			name: unit?.name ?? "",
			abbreviation: unit?.abbreviation ?? "",
			allows_fraction: unit?.allows_fraction ?? false,
		},
	});

	// The row can change under a mounted dialog when the table refetches, so
	// the form is re-seeded each time it opens rather than only on mount.
	useEffect(() => {
		if (!open) return;

		form.reset({
			name: unit?.name ?? "",
			abbreviation: unit?.abbreviation ?? "",
			allows_fraction: unit?.allows_fraction ?? false,
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, unit?.id]);

	const setOpen = (next: boolean) => {
		if (isControlled) {
			onOpenChange?.(next);
		} else {
			setInternalOpen(next);
		}
	};

	const onSubmit = (data: UnitFormData) => {
		// An empty string means "not supplied", not "set to blank" — the
		// abbreviation is derived from the name server-side when omitted.
		const payload = {
			name: data.name,
			abbreviation: data.abbreviation || null,
			allows_fraction: data.allows_fraction,
		};

		const onSuccess = () => setOpen(false);

		if (isEdit) {
			updateUnit.mutate({ id: unit.id, ...payload }, { onSuccess });
		} else {
			createUnit.mutate(payload, { onSuccess });
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger ? <DialogTrigger render={trigger} /> : null}
			<DialogContent className="sm:max-w-md">
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<DialogHeader>
						<DialogTitle>{isEdit ? "Edit Unit" : "Add New Unit"}</DialogTitle>
						<DialogDescription>
							{isEdit
								? "Update how this unit is counted and labelled."
								: "How stock is counted and sold — piraso, sachet, sako, kilo."}
						</DialogDescription>
					</DialogHeader>
					<FieldGroup>
						<Field>
							<Label htmlFor="name">Name</Label>
							<Input id="name" placeholder="e.g. sachet" {...form.register("name")} />
							<FieldError errors={[form.formState.errors.name]} />
						</Field>
						<Field>
							<Label htmlFor="abbreviation">Abbreviation</Label>
							<Input
								id="abbreviation"
								placeholder="Auto-generated if blank"
								{...form.register("abbreviation")}
							/>
							<FieldError errors={[form.formState.errors.abbreviation]} />
						</Field>
						<Field orientation="horizontal">
							<Controller
								control={form.control}
								name="allows_fraction"
								render={({ field }) => (
									<Switch
										id="allows_fraction"
										checked={field.value}
										onCheckedChange={field.onChange}
									/>
								)}
							/>
							<Label htmlFor="allows_fraction">
								Allow fractions (half a kilo, not half an itlog)
							</Label>
						</Field>
					</FieldGroup>
					<DialogFooter>
						<DialogClose render={<Button variant="outline">Cancel</Button>} />
						<Button type="submit" disabled={pending}>
							{pending ? "Saving..." : "Save changes"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
