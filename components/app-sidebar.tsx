"use client";

import * as React from "react";

import { useAuthStore } from "@/stores/authStore";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
	TerminalIcon,
	UsersIcon,
	ChartBar,
	KeyRoundIcon,
	StoreIcon,
	PackageIcon,
	BoxesIcon,
	ShoppingCartIcon,
	HandCoinsIcon,
	TruckIcon,
	ClipboardListIcon,
	ReceiptIcon,
	RulerIcon,
	Settings2Icon,
	Building2Icon,
	LifeBuoyIcon,
	ScrollTextIcon,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";

const data = {
	user: {
		name: "shadcn",
		email: "m@example.com",
		avatar: "/avatars/shadcn.jpg",
	},
	navMain: [
		{
			title: "Dashboard",
			url: "/dashboard",
			permission: "reports.view",
			icon: <ChartBar />,
		},
		{
			title: "Point of Sale",
			url: "/pos",
			permission: "sales.create",
			icon: <ShoppingCartIcon />,
			isActive: true,
		},
		{
			title: "Branches",
			url: "/branches",
			permission: "branches.view",
			icon: <StoreIcon />,
			isActive: true,
		},
		{
			title: "Products",
			url: "/products",
			permission: "products.view",
			icon: <PackageIcon />,
			isActive: true,
		},
		{
			title: "Categories",
			url: "/categories",
			permission: "categories.view",
			icon: <ClipboardListIcon />,
			isActive: true,
		},
		{
			title: "Inventory",
			url: "/inventory",
			permission: "inventory.view",
			icon: <BoxesIcon />,
			isActive: true,
		},
		{
			title: "Customers & Utang",
			url: "/customers",
			permission: "customers.view",
			icon: <HandCoinsIcon />,
			isActive: true,
		},
		{
			title: "Suppliers",
			url: "/suppliers",
			permission: "suppliers.view",
			icon: <TruckIcon />,
			isActive: true,
		},
		{
			title: "Expenses",
			url: "/expenses",
			permission: "expenses.view",
			icon: <ReceiptIcon />,
			isActive: true,
		},
		{
			title: "Reports & Z-Reading",
			url: "/reports",
			permission: "reports.view",
			icon: <ChartBar />,
			isActive: true,
		},
	],

	/**
	 * Configuration rather than daily work — who can use the system, what they
	 * may do, and what the till is allowed to take off a sale. Separated so the
	 * operational list stays short for a tindera who never touches any of it.
	 */
	navSettings: [
		{
			title: "Users Management",
			url: "/users",
			permission: "users.view",
			icon: <UsersIcon />,
			isActive: true,
		},
		{
			title: "Roles & Permissions",
			url: "/roles-permissions",
			permission: "roles.view",
			icon: <KeyRoundIcon />,
			isActive: true,
		},
		{
			title: "Discounts",
			url: "/discounts",
			permission: "discount-types.view",
			icon: <HandCoinsIcon />,
			isActive: true,
		},
		{
			title: "Units",
			url: "/units",
			permission: "units.view",
			icon: <RulerIcon />,
			isActive: true,
		},
		{
			title: "Store Settings",
			url: "/settings",
			permission: "settings.view",
			icon: <Settings2Icon />,
			isActive: true,
		},
		{
			title: "Stores",
			url: "/stores",
			permission: "stores.view",
			icon: <Building2Icon />,
			isActive: true,
		},
		{
			title: "Support",
			url: "/support",
			permission: "support.view",
			icon: <LifeBuoyIcon />,
			isActive: true,
		},
		{
			title: "Activity Log",
			url: "/activity-logs",
			permission: "activity-logs.view",
			icon: <ScrollTextIcon />,
			isActive: true,
		},
	],
};
/**
 * The store name for the sidebar header, in the three states that actually
 * occur.
 *
 * This sits outside `visibleNav`, so it needs its own hydration guard —
 * rendering before rehydration would flash a fallback name at every user on
 * every refresh. And `store` is optional on purpose: a session persisted to
 * localStorage before the field existed has no `store` key until `useUser()`
 * refetches `/auth/me`, so the absent case is a real state and not a bug.
 */
function StoreIdentity() {
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const storeName = useAuthStore((state) => state.user?.store?.name);

	if (!hasHydrated) {
		return (
			<div className="grid flex-1 gap-1.5">
				<Skeleton className="h-3.5 w-28" />
				<Skeleton className="h-3 w-20" />
			</div>
		);
	}

	return (
		<div className="grid flex-1 text-left text-sm leading-tight">
			<span className="truncate font-medium">{storeName ?? "Your Store"}</span>
			{/* Not the slug: that is an internal handle, not a thing to show. */}
			<span className="truncate text-xs">Sari-Sari POS</span>
		</div>
	);
}

/**
 * Only the items the user can actually reach.
 *
 * The permissions here are a **second, independent copy** of the ones in
 * `lib/navigation.ts` — this list carries icons, that one does not, and nothing
 * links them. Adding a page means editing both: an entry only here gives a link
 * `<RequirePermission>` then refuses, and an entry only there gives a reachable
 * route with no way to navigate to it.
 */
function visibleNav(
	items: typeof data.navMain,
	hasHydrated: boolean,
	can: (permission: string) => boolean,
) {
	// Before rehydration nothing is granted, so rendering now would flash an
	// empty sidebar at the owner on every refresh.
	if (!hasHydrated) return [];

	return items.filter((item) => !item.permission || can(item.permission));
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const hasPermission = useAuthStore((state) => state.hasPermission);
	const navMain = visibleNav(data.navMain, hasHydrated, hasPermission);
	const navSettings = visibleNav(data.navSettings, hasHydrated, hasPermission);

	return (
		<Sidebar variant="inset" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" render={<a href="#" />}>
							<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
								<TerminalIcon className="size-4" />
							</div>
							<StoreIdentity />
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain items={navMain} />
				{/* Hidden entirely when the user can reach none of it — a tindera
				    should not see an empty Settings heading. */}
				{navSettings.length > 0 ? (
					<NavMain items={navSettings} label="Settings" />
				) : null}
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={data.user} />
			</SidebarFooter>
		</Sidebar>
	);
}
