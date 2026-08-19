"use client";
import UnprotectedRoutes from "@/components/unprotected-routes";

export default function UnprotectedLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return <UnprotectedRoutes>{children}</UnprotectedRoutes>;
}
