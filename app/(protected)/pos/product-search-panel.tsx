"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ProductThumb from "@/components/product-thumb";
import { useState } from "react";
import { SearchIcon } from "lucide-react";
import { useProductOptions } from "@/hooks/use-product";
import { ProductResponse, ProductUnitResponse } from "@/types";
import { peso } from "@/lib/money";

type Props = {
	onPick: (product: ProductResponse, unit: ProductUnitResponse) => void;
};

/**
 * Manual search matters more than the scanner here: most of the shelf has no
 * barcode. The API spans name, SKU, barcode, and category in one filter.
 *
 * One row per *selling unit*, not per product — the same model as the quick
 * buttons. A product sold in sachet, strip, and box returns three rows, each
 * one tap to add, rather than one row and a dropdown to open first.
 */
export default function ProductSearchPanel({ onPick }: Props) {
	const [search, setSearch] = useState("");
	const { data, isLoading } = useProductOptions(search);
	const products = search ? (data?.data ?? []) : [];

	// Ladder order comes from the API: Product::units() carries
	// orderBy('sort_order'), so a product reads sachet, strip, box.
	const rows = products.flatMap((product) =>
		(product.units ?? []).map((unit) => ({ product, unit })),
	);

	// flatMap yields nothing for a product with no units, so these need their
	// own branch. Shown rather than hidden: a product created before its
	// selling units exist would otherwise vanish from search with nothing
	// saying why, which reads as a broken search.
	const unsellable = products.filter(
		(product) => (product.units?.length ?? 0) === 0,
	);

	return (
		<div className="space-y-2">
			<div className="relative">
				<SearchIcon className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
				<Input
					className="pl-9"
					placeholder="Search: name, SKU, or barcode"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
				/>
			</div>

			{isLoading && search ? (
				<p className="text-muted-foreground text-sm">Searching...</p>
			) : null}

			<div className="max-h-72 space-y-1 overflow-y-auto">
				{rows.map(({ product, unit }) => (
					<div
						key={`${product.id}:${unit.id}`}
						className="flex items-center gap-2 rounded-md border p-2"
					>
						<ProductThumb
							name={product.name}
							imageUrl={product.image_url}
							className="size-9 shrink-0"
						/>
						<div className="min-w-0 flex-1">
							{/* The unit sits on the name line: three rows for one product
							    would otherwise read as duplicates. */}
							<p className="truncate text-sm">
								{product.name}
								<span className="text-muted-foreground">
									{" · "}
									{unit.unit?.name}
								</span>
							</p>
							<p className="text-muted-foreground text-xs">
								{peso(unit.selling_price)}
							</p>
						</div>

						<Button type="button" onClick={() => onPick(product, unit)}>
							Add
						</Button>
					</div>
				))}

				{unsellable.map((product) => (
					<div
						key={`empty:${product.id}`}
						className="flex items-center gap-2 rounded-md border border-dashed p-2 opacity-60"
					>
						<ProductThumb
							name={product.name}
							imageUrl={product.image_url}
							className="size-9 shrink-0"
						/>
						<div className="min-w-0 flex-1">
							<p className="truncate text-sm">{product.name}</p>
							<p className="text-muted-foreground text-xs">no selling unit</p>
						</div>
						<Button type="button" disabled>
							Add
						</Button>
					</div>
				))}
			</div>
		</div>
	);
}
