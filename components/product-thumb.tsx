"use client";

import { PackageIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type Props = {
	name: string;
	imageUrl?: string | null;
	/** Tailwind size class — `size-10` on the products table, smaller on POS rows. */
	className?: string;
};

/**
 * A product's picture, or the package icon when it has none.
 *
 * Most products have no image, so the fallback is the common case rather than
 * the edge one. The `imageUrl` guard matters for that reason: `AvatarImage`
 * with a null `src` renders a broken image instead of falling through to
 * `AvatarFallback`.
 *
 * Only the size varies between call sites; the rounding and the fallback are
 * fixed here so the products table and the two POS surfaces cannot drift.
 */
export default function ProductThumb({ name, imageUrl, className }: Props) {
	return (
		<Avatar className={cn("rounded-md", className)}>
			{imageUrl ? (
				<AvatarImage src={imageUrl} alt={name} className="rounded-md" />
			) : null}
			<AvatarFallback className="rounded-md">
				<PackageIcon className="size-4" />
			</AvatarFallback>
		</Avatar>
	);
}
