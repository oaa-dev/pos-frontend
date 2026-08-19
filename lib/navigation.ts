/**
 * What each route requires.
 *
 * **Not** the single source of truth, despite how this used to read. Only the
 * route guard (`components/require-permission.tsx`) reads this list;
 * `components/app-sidebar.tsx` carries a second, independent copy because it
 * needs icons, and nothing links the two. Adding a page means editing both —
 * an entry only in the sidebar gives a link the guard refuses, and an entry
 * only here gives a reachable route nothing links to.
 *
 * These permissions are **cosmetic**. Every one of them is already enforced
 * server-side by `can:` middleware on the API route. Hiding a control only
 * stops the app offering an action it knows will fail; it is not a security
 * boundary, and removing a backend guard because "the button is hidden" would
 * be a real hole.
 */
export type NavItem = {
	title: string;
	url: string;
	/** Omitted means any authenticated user may enter. */
	permission?: string;
};

export const NAV_ITEMS: NavItem[] = [
	// Its figures are the reports', so it needs the same permission — a
	// tindera lands on the till instead.
	{ title: "Dashboard", url: "/dashboard", permission: "reports.view" },
	{ title: "Point of Sale", url: "/pos", permission: "sales.create" },
	{ title: "Branches", url: "/branches", permission: "branches.view" },
	{ title: "Products", url: "/products", permission: "products.view" },
	{ title: "Categories", url: "/categories", permission: "categories.view" },
	{ title: "Units", url: "/units", permission: "units.view" },
	{ title: "Discounts", url: "/discounts", permission: "discount-types.view" },
	{ title: "Inventory", url: "/inventory", permission: "inventory.view" },
	{ title: "Customers & Utang", url: "/customers", permission: "customers.view" },
	{ title: "Suppliers", url: "/suppliers", permission: "suppliers.view" },
	{ title: "Expenses", url: "/expenses", permission: "expenses.view" },
	{ title: "Reports & Z-Reading", url: "/reports", permission: "reports.view" },
	{ title: "Users Management", url: "/users", permission: "users.view" },
	{
		title: "Roles & Permissions",
		url: "/roles-permissions",
		permission: "roles.view",
	},
	{ title: "Store Settings", url: "/settings", permission: "settings.view" },
	{ title: "Support", url: "/support", permission: "support.view" },

	// Platform-level, like `stores` below: `activity-logs.view` is in
	// PermissionSeeder::PLATFORM_MODULES, so no customer sees this entry.
	{
		title: "Activity Log",
		url: "/activity-logs",
		permission: "activity-logs.view",
	},

	// Managing *other people's* stores, not one's own. `stores.*` is
	// platform-level and excluded from the owner wildcard, so no customer sees
	// this entry.
	{ title: "Stores", url: "/stores", permission: "stores.view" },
];

/**
 * The permission guarding a pathname, or undefined when the route is open to
 * any authenticated user.
 *
 * Matches on prefix so nested routes inherit their parent's requirement —
 * `/users/3/profile` is guarded by the same permission as `/users`. The
 * longest match wins, so a future `/users/settings` with its own entry would
 * take precedence.
 */
export function permissionForPath(pathname: string): string | undefined {
	const match = NAV_ITEMS.filter(
		(item) => pathname === item.url || pathname.startsWith(`${item.url}/`),
	).sort((a, b) => b.url.length - a.url.length)[0];

	return match?.permission;
}

/**
 * Where to send someone after login, or after they hit a page that is not
 * theirs.
 *
 * A tindera who can sell but cannot see reports opens straight to the till —
 * the only screen she needs all shift.
 */
export function landingPath(can: (permission: string) => boolean): string {
	if (can("reports.view")) {
		return "/dashboard";
	}

	// Everyone else goes to the till. Not /dashboard: it needs reports.view,
	// so falling back there would land a low-permission user on a page the
	// guard immediately refuses.
	return "/pos";
}
