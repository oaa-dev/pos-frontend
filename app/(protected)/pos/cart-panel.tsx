"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { peso } from "@/lib/money";

export default function CartPanel() {
	const lines = useCartStore((state) => state.lines);
	const setQuantity = useCartStore((state) => state.setQuantity);
	const removeLine = useCartStore((state) => state.removeLine);

	if (lines.length === 0) {
		return (
			<div className="text-muted-foreground flex flex-1 items-center justify-center text-sm">
				Scan or tap an item to start
			</div>
		);
	}

	return (
		<div className="flex-1 divide-y overflow-y-auto">
			{lines.map((line) => (
				<div key={line.key} className="flex items-center gap-2 py-2">
					<div className="min-w-0 flex-1">
						<p className="truncate text-sm">{line.productName}</p>
						<p className="text-muted-foreground text-xs">
							{peso(line.unitPrice)} / {line.unitName}
						</p>
					</div>

					{/* Big targets: this is used on a tablet with one hand. */}
					<div className="flex items-center gap-1">
						<Button
							type="button"
							variant="outline"
							className="size-8 p-0"
							onClick={() => setQuantity(line.key, line.quantity - 1)}
						>
							<Minus className="size-3" />
						</Button>
						<Input
							className="h-8 w-16 text-center tabular-nums"
							type="number"
							step="0.001"
							value={line.quantity}
							onChange={(event) =>
								setQuantity(line.key, Number(event.target.value))
							}
						/>
						<Button
							type="button"
							variant="outline"
							className="size-8 p-0"
							onClick={() => setQuantity(line.key, line.quantity + 1)}
						>
							<Plus className="size-3" />
						</Button>
					</div>

					<div className="w-20 text-right text-sm tabular-nums">
						{peso(line.quantity * line.unitPrice - line.lineDiscount)}
					</div>

					<Button
						type="button"
						variant="ghost"
						className="size-8 p-0"
						onClick={() => removeLine(line.key)}
					>
						<span className="sr-only">Remove</span>
						<Trash2 className="size-4" />
					</Button>
				</div>
			))}
		</div>
	);
}
