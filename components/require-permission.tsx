"use client";

import { Button } from "@/components/ui/button";
import { ShieldOffIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { landingPath, permissionForPath } from "@/lib/navigation";

/**
 * Guards direct URL entry — typing /users as a tindera, or following a shared
 * link.
 *
 * Client-side by necessity: the token lives in localStorage, so Next.js
 * middleware would see every request as unauthenticated. That is acceptable
 * because this is UX rather than a security boundary — the API refuses the
 * request regardless.
 */
export default function RequirePermission({
	children,
}: {
	children: React.ReactNode;
}) {
	const pathname = usePathname();
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const hasPermission = useAuthStore((state) => state.hasPermission);

	const required = permissionForPath(pathname);

	// Never decide before the store has rehydrated, or a refresh on /products
	// would bounce the owner out of a page they own.
	if (!hasHydrated || !required || hasPermission(required)) {
		return children;
	}

	return (
		<main className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
			<ShieldOffIcon className="text-muted-foreground size-10" />
			<div>
				<h1 className="text-xl">You do not have access</h1>
				<p className="text-muted-foreground mt-1 text-sm">
					Requires <code className="font-mono text-xs">{required}</code> to open this page. Ask the owner if you need it.
				</p>
			</div>
			<Button
				nativeButton={false}
				render={<Link href={landingPath(hasPermission)}>Go back</Link>}
			/>
		</main>
	);
}
