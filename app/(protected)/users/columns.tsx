"use client";

import { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
	ACCOUNT_STATUS_DOT,
	ACCOUNT_STATUS_IS_MUTED,
	ACCOUNT_STATUS_LABELS,
	toAccountStatus,
} from "@/lib/user-status";
import { UserResponse } from "@/types";

import Actions from "./actions";

export const columns: ColumnDef<UserResponse>[] = [
	{
		accessorKey: "name",
		header: "Fullname",
	},
	{
		accessorKey: "email",
		header: "Email Address",
	},
	{
		id: "role",
		header: "Role",
		cell: ({ row }) => {
			const role = row.original.role;

			// `users.role_id` is nullOnDelete, so deleting a role silently
			// unassigns everyone holding it — and a roleless account is refused
			// by every guarded route. Worth showing as a problem rather than an
			// empty cell that reads as a rendering glitch.
			if (!role) {
				return (
					<Badge variant="outline" className="text-muted-foreground">
						No role
					</Badge>
				);
			}

			return <Badge variant="secondary">{role.name}</Badge>;
		},
	},
	{
		accessorKey: "created_at",
		header: "Created At",
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => {
			const status = toAccountStatus(row.getValue("status") as string);

			return (
				<span className="flex items-center gap-2">
					<span
						aria-hidden
						className={cn(
							"size-1.5 shrink-0 rounded-full ring-4",
							ACCOUNT_STATUS_DOT[status],
						)}
					/>

					<span
						className={cn(
							"text-sm",
							ACCOUNT_STATUS_IS_MUTED[status] && "text-muted-foreground",
						)}
					>
						{ACCOUNT_STATUS_LABELS[status]}
					</span>
				</span>
			);
		},
	},
	{
		id: "actions",
		cell: ({ row }) => <Actions user={row.original} />,
	},
];
