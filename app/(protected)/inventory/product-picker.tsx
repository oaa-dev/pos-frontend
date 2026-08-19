"use client";

import { Field } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useProductOptions } from "@/hooks/use-product";
import { ProductResponse } from "@/types";

type Props = {
	product?: ProductResponse;
	onPick: (product: ProductResponse) => void;
};

/**
 * Search then pick, because half the shelf has no barcode. The search spans
 * name, SKU, barcode, and category on the API side.
 */
export default function ProductPicker({ product, onPick }: Props) {
	const [search, setSearch] = useState("");
	const { data: products } = useProductOptions(search);

	return (
		<Field>
			<Label htmlFor="product-search">Product</Label>
			<Input
				id="product-search"
				placeholder="Search by name, keyword, PLU, or barcode"
				value={search}
				onChange={(event) => setSearch(event.target.value)}
			/>
			<Select
				value={product?.id ? String(product.id) : ""}
				onValueChange={(value) => {
					const picked = products?.data.find(
						(item) => item.id === Number(value),
					);
					if (picked) onPick(picked);
				}}
			>
				<SelectTrigger>
					<SelectValue placeholder="Pick a product" />
				</SelectTrigger>
				<SelectContent>
					{products?.data.map((item) => (
						<SelectItem key={item.id} value={String(item.id)}>
							{item.name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</Field>
	);
}
