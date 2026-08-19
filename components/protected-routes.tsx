import { useUser } from "@/hooks/use-auth";
import { useAuthStore } from "@/stores/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedRoutes({
	children,
}: {
	children: React.ReactNode;
}) {
	const router = useRouter();
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const { isFetching: isRefreshingUser } = useUser();

	useEffect(() => {
		if (!hasHydrated) return; // Wait until the auth state is loaded

		if (!isAuthenticated) {
			router.replace("/login");
		}
	}, [hasHydrated, isAuthenticated, router]);

	// The persisted user is only a fast startup snapshot. Always let /auth/me
	// replace it before rendering permission-aware navigation or route guards,
	// otherwise a permission granted after login remains invisible here.
	if (!hasHydrated || (isAuthenticated && isRefreshingUser)) {
		return (
			<main className="min-h-screen flex items-center justify-center">
				<p className="text-sm text-muted-foreground">Loading...</p>
			</main>
		);
	}

	if (!isAuthenticated) {
		return null;
	}

	return children;
}
