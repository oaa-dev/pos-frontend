"use client";
import ProtectedRoutes from "@/components/protected-routes";
import RequirePermission from "@/components/require-permission";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "@/components/app-sidebar";

export default function ProtectedLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<ProtectedRoutes>
			<SidebarProvider>
				<AppSidebar />
				<SidebarInset>
					<header className="flex h-16 shrink-0 items-center gap-2">
						<div className="flex items-center gap-2 px-4">
							<SidebarTrigger className="-ml-1" />
							<Separator
								orientation="vertical"
								className="mr-2 data-vertical:h-4 data-vertical:self-auto"
							/>
						</div>
					</header>

					<RequirePermission>{children}</RequirePermission>
				</SidebarInset>
			</SidebarProvider>
		</ProtectedRoutes>
	);
}
