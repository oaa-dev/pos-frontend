import { useAuthStore } from "@/stores/authStore";
import { landingPath } from "@/lib/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function UnprotectedRoutes({
	children,
}: {
	children: React.ReactNode;
}) {
	const router = useRouter();
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

	useEffect(() => {
		if (!hasHydrated) return; // Wait until the auth state is loaded

		if (isAuthenticated) {
			router.replace(landingPath(useAuthStore.getState().hasPermission));
		}
	}, [hasHydrated, isAuthenticated, router]);

	if (!hasHydrated) {
		return (
			<main className="min-h-screen flex items-center justify-center">
				<p className="text-sm text-muted-foreground">Loading...</p>
			</main>
		);
	}

	if (isAuthenticated) {
		return null;
	}

	return children;
}
