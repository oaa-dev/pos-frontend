"use client";

import { useAuthStore } from "@/stores/authStore";

type Props = {
	/** A catalogue permission, e.g. "products.create". */
	permission?: string;
	/** All of these must be held. Ignored when `permission` is given. */
	all?: string[];
	children: React.ReactNode;
	fallback?: React.ReactNode;
};

/**
 * Renders children only when the current user holds the permission.
 *
 * Cosmetic only — the API enforces the same permission on every guarded
 * route. This exists so the UI does not offer actions it knows will 403.
 *
 * Waits for hydration. Zustand rehydrates from localStorage *after* the first
 * render, so a check that runs too early sees no permissions at all and would
 * hide controls from the owner on every hard refresh. Handling it here means
 * no call site has to remember.
 */
export default function Can({ permission, all, children, fallback = null }: Props) {
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const hasPermission = useAuthStore((state) => state.hasPermission);
	const hasAllPermissions = useAuthStore((state) => state.hasAllPermissions);

	if (!hasHydrated) {
		return fallback;
	}

	const granted = permission
		? hasPermission(permission)
		: all
			? hasAllPermissions(all)
			: true;

	return granted ? children : fallback;
}
