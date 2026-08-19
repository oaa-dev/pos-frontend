"use client";

import { Field } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { ProductResponse } from "@/types";

type Props = {
	product: ProductResponse;
	value: number;
	onChange: (productUnitId: number) => void;
};

/** Where multi-UOM meets the form: receive by box, adjust by sachet. */
export default function UnitSelect({ product, value, onChange }: Props) {
	return (
		<Field>
			<Label htmlFor="product_unit_id">Unit</Label>
			<Select
				value={value ? String(value) : ""}
				onValueChange={(next) => onChange(next ? Number(next) : 0)}
			>
				<SelectTrigger id="product_unit_id">
					<SelectValue placeholder="Select a unit" />
				</SelectTrigger>
				<SelectContent>
					{product.units?.map((unit) => (
						<SelectItem key={unit.id} value={String(unit.id)}>
							{unit.unit?.name}
							{unit.is_base
								? " (base)"
								: ` — ${Number(unit.conversion_factor)} base units`}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</Field>
	);
}
