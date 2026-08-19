"use client";

import { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Role } from "@/types";
import Link from "next/link";
import { PenBox } from "lucide-react";
import { Button } from "@/components/ui/button";
import Can from "@/components/can";

/**
 * One segment per permission in the catalogue, always in the same order — so
 * two meters can be compared by shape alone, not just by their totals.
 */
function CoverageMeter({
	granted,
	all,
}: {
	granted: string[];
	all: string[];
}) {
	return (
		<div className="flex items-center gap-2.5">
			<div className="flex gap-px" aria-hidden>
				{all.map((permission) => (
					<span
						key={permission}
						className={cn(
							"h-2.5 w-1 rounded-[1px]",
							granted.includes(permission) ? "bg-primary" : "bg-border",
						)}
					/>
				))}
			</div>
			<p className="text-sm tabular-nums tracking-[-0.03em] text-primary">
				{granted.length}
				<span className="text-muted-foreground">/{all.length}</span>
			</p>
		</div>
	);
}

function StatusCell({ status }: { status: string }) {
	const isActive = status === "active";

	return (
		<span className="flex items-center gap-2">
			<span
				aria-hidden
				className={cn(
					"size-1.5 shrink-0 rounded-full ring-4",
					isActive
						? "bg-emerald-500 ring-emerald-500/20"
						: "bg-muted-foreground ring-muted-foreground/20",
				)}
			/>
			<span className={cn("text-sm", !isActive && "text-muted-foreground")}>
				{isActive ? "Active" : "Inactive"}
			</span>
		</span>
	);
}

/**
 * A factory rather than a constant: the coverage meter needs the full
 * catalogue, which is fetched rather than hardcoded.
 */
export function createRoleColumns(allPermissions: string[]): ColumnDef<Role>[] {
	return [
		{
			accessorKey: "name",
			header: "Role Name",
		},
		{
			accessorKey: "slug",
			header: "Slug",
			cell: ({ row }) => (
				<span className="text-sm text-muted-foreground">
					{row.original.slug}
				</span>
			),
		},
		{
			id: "coverage",
			header: "Permissions",
			cell: ({ row }) => (
				<CoverageMeter
					granted={(row.original.permissions ?? []).map(
						(permission) => permission.name,
					)}
					all={allPermissions}
				/>
			),
		},
		{
			accessorKey: "is_system",
			header: "Type",
			cell: ({ row }) =>
				row.original.is_system ? (
					<Badge variant="secondary">System</Badge>
				) : (
					<Badge variant="outline">Custom</Badge>
				),
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => <StatusCell status={row.original.status} />,
		},
		{
			id: "actions",
			cell: ({ row }) => (
				// A system role's permissions are editable even though its name
				// and slug are not, so every row gets the same entry point.
				<Can permission="roles.update">
					<Button
						variant="ghost"
						size="sm"
						render={
							<Link href={`/roles-permissions/${row.original.id}`}>
								<PenBox className="size-4" />
								Edit
							</Link>
						}
					/>
				</Can>
			),
		},
	];
}
