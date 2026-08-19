"use client";

import { useState } from "react";
import { Layers, MoreHorizontal, PenBox } from "lucide-react";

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

import { ProductResponse } from "@/types";
import ProductFormDialog from "./product-form-dialog";
import SellingUnitsDialog from "./selling-units-dialog";
import Can from "@/components/can";

export default function Actions({ product }: { product: ProductResponse }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [unitsOpen, setUnitsOpen] = useState(false);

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
					{/* DropdownMenuLabel is Base UI's Menu.GroupLabel and reads context
					    from a Menu.Group. Used bare it breaks the whole menu render. */}
					<DropdownMenuGroup>
						<DropdownMenuLabel>Actions</DropdownMenuLabel>
					</DropdownMenuGroup>
					<DropdownMenuSeparator />
					<Can permission="products.update">
						<DropdownMenuItem
							onClick={() => {
								setMenuOpen(false);
								setTimeout(() => setEditOpen(true), 0);
							}}
						>
							<PenBox />
							Edit Product
						</DropdownMenuItem>
						<DropdownMenuItem
							onClick={() => {
								setMenuOpen(false);
								setTimeout(() => setUnitsOpen(true), 0);
							}}
						>
							<Layers />
							Selling Units
							{/* A product created without units lands here for its first. */}
							{product.units?.length ? null : (
								<span className="text-muted-foreground ml-auto text-xs">
									none yet
								</span>
							)}
						</DropdownMenuItem>
					</Can>
				</DropdownMenuContent>
			</DropdownMenu>

			<ProductFormDialog
				product={product}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>

			<SellingUnitsDialog
				product={product}
				open={unitsOpen}
				onOpenChange={setUnitsOpen}
			/>
		</>
	);
}
