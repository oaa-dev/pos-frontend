import { User } from "@/types";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Permissions hang off the single role — `/auth/me` returns them as
 * `role.permissions`. There is no flat `user.permissions` array.
 */
function permissionNames(user: User | null): string[] {
	return user?.role?.permissions?.map((permission) => permission.name) ?? [];
}

interface AuthState {
	user: User | null;
	token: string | null;
	isAuthenticated: boolean;
	hasHydrated: boolean;

	setUser: (user: User | null) => void;
	setToken: (token: string | null) => void;
	setAuth: (user: User | null, token: string | null) => void;
	logout: () => void;
	setHasHydrated: (hasHydrated: boolean) => void;

	hasRole: (role: string) => boolean;
	hasAnyRole: (roles: string[]) => boolean;
	hasPermission: (permission: string) => boolean;
	hasAllPermissions: (permissions: string[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
	persist(
		(set, get) => ({
			user: null,
			token: null,
			isAuthenticated: false,
			hasHydrated: false,

			setUser: (user) => set({ user, isAuthenticated: !!user }),
			setToken: (token) => set({ token, isAuthenticated: !!token }),
			setAuth: (user: User | null, token: string | null) =>
				set({
					user,
					token,
					isAuthenticated: !!user && !!token,
				}),
			setHasHydrated: (hasHydrated) => set({ hasHydrated: hasHydrated }),
			logout: () =>
				set({
					user: null,
					token: null,
					isAuthenticated: false,
				}),

			// A user has at most one role, and a self-registered user has none
			// at all — every check below has to survive `role` being null or
			// absent, which is why they all go through optional chaining.
			hasRole: (role) => get().user?.role?.slug === role,

			hasAnyRole: (roles) => {
				const slug = get().user?.role?.slug;
				return slug ? roles.includes(slug) : false;
			},

			hasPermission: (permission) =>
				permissionNames(get().user).includes(permission),

			hasAllPermissions: (permissions) => {
				const granted = permissionNames(get().user);
				return permissions.every((permission) => granted.includes(permission));
			},
		}),
		{
			name: "auth-storage", // unique name
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({
				user: state.user,
				token: state.token,
				isAuthenticated: state.isAuthenticated,
			}),
			onRehydrateStorage: () => (state) => {
				state?.setHasHydrated(true);
			},
		},
	),
);
