"use client";

import { Button } from "@/components/ui/button";
import ProductThumb from "@/components/product-thumb";
import { useFavoriteProducts } from "@/hooks/use-product";
import { ProductResponse, ProductUnitResponse } from "@/types";
import { peso } from "@/lib/money";

type Props = {
	onPick: (product: ProductResponse, unit: ProductUnitResponse) => void;
};

/**
 * Most sari-sari transactions are two or three known items — yelo, itlog,
 * load, softdrinks, sigarilyo. One tap each is the difference between a POS
 * that gets used and a notebook that stays open beside it.
 *
 * One tile per *selling unit*, not per product: a sachet and a box are
 * different prices and different things to sell, so each gets its own button.
 * That keeps the choice at zero taps for goods with no barcode to scan, which
 * is most of the shelf.
 */
export default function QuickButtons({ onPick }: Props) {
	const { data, isLoading } = useFavoriteProducts();
	const products = data?.data ?? [];

	if (isLoading) {
		return <p className="text-muted-foreground text-sm">Loading...</p>;
	}

	if (products.length === 0) {
		return (
			<p className="text-muted-foreground text-sm">
				No quick buttons yet — mark a product as a quick button to see it here.
			</p>
		);
	}

	// Ordering falls out of the API: favourites come back by favorite_sort and
	// Product::units() carries orderBy('sort_order'), so a product's units stay
	// in ladder order — sachet, strip, box.
	const tiles = products.flatMap((product) =>
		(product.units ?? []).map((unit) => ({ product, unit })),
	);

	// A favourite with no selling units yet. It gets one disabled tile rather
	// than vanishing — a product that silently is not there reads as a broken
	// POS, not as one waiting to be set up.
	const unsellable = products.filter(
		(product) => (product.units?.length ?? 0) === 0,
	);

	return (
		<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
			{tiles.map(({ product, unit }) => (
				<Button
					key={`${product.id}:${unit.id}`}
					type="button"
					variant="outline"
					className="h-auto flex-col items-start gap-0.5 p-3 text-left"
					onClick={() => onPick(product, unit)}
				>
					<ProductThumb
						name={product.name}
						imageUrl={product.image_url}
						className="size-8"
					/>
					<span className="w-full truncate text-sm font-medium">
						{product.name}
					</span>
					<span className="text-muted-foreground text-xs">
						{peso(unit.selling_price)} / {unit.unit?.name}
					</span>
				</Button>
			))}

			{unsellable.map((product) => (
				<Button
					key={`empty:${product.id}`}
					type="button"
					variant="outline"
					disabled
					className="h-auto flex-col items-start gap-0.5 p-3 text-left"
				>
					<ProductThumb
						name={product.name}
						imageUrl={product.image_url}
						className="size-8"
					/>
					<span className="w-full truncate text-sm font-medium">
						{product.name}
					</span>
					<span className="text-muted-foreground text-xs">no selling unit</span>
				</Button>
			))}
		</div>
	);
}
