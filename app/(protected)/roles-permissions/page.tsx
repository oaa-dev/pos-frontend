"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlusCircleIcon } from "lucide-react";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import Can from "@/components/can";
import { DataTable } from "@/components/datatable/datatable";

import { usePermissions, useRoles } from "@/hooks/use-role";
import { SearchField } from "@/types";

import { createRoleColumns } from "./columns";

export default function RolesAndPermissions() {
	const [sort, setSort] = useState<string>("name");
	const [filter, setFilter] = useState<Record<string, string | number>>({});
	const [page, setPage] = useState<number>(1);
	const [perPage, setPerPage] = useState(10);

	const { data, isLoading, error } = useRoles({
		sort,
		perPage,
		filters: filter,
		page,
	});

	const { data: permissionGroups } = usePermissions();

	// The meter's segments follow the real catalogue, in module order, so the
	// denominator is whatever the backend actually seeds.
	const allPermissions = useMemo(
		() =>
			(permissionGroups?.data ?? []).flatMap((group) =>
				group.permissions.map((permission) => permission.name),
			),
		[permissionGroups],
	);

	const columns = useMemo(
		() => createRoleColumns(allPermissions),
		[allPermissions],
	);

	const searchFields: SearchField[] = [
		{
			type: "text" as const,
			id: "name",
			name: "Name",
			placeholder: "Search by name",
		},
		{
			type: "text" as const,
			id: "slug",
			name: "Slug",
			placeholder: "Search by slug",
		},
		{
			type: "select" as const,
			id: "is_system",
			name: "Type",
			placeholder: "System or custom",
			options: [
				{ value: "1", label: "System" },
				{ value: "0", label: "Custom" },
			],
		},
		{
			type: "select" as const,
			id: "status",
			name: "Status",
			placeholder: "Search by status",
			options: [
				{ value: "active", label: "Active" },
				{ value: "inactive", label: "Inactive" },
			],
		},
	];

	return (
		<div className="flex flex-1 flex-col gap-5 p-6 pt-0">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h1 className="text-2xl tracking-[-0.02em]">
						Roles &amp; permissions
					</h1>
					<Breadcrumb className="mt-1">
						<BreadcrumbList>
							<BreadcrumbItem className="hidden md:block">
								<BreadcrumbLink href="#">Role management</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden md:block" />
							<BreadcrumbItem>
								<BreadcrumbPage>Who can do what across PilaPH.</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<Can permission="roles.create">
					<Button nativeButton={false} render={<Link href="/roles-permissions/new" />}>
						<PlusCircleIcon />
						New role
					</Button>
				</Can>
			</div>

			<DataTable
				columns={columns}
				data={data?.data ?? []}
				setSort={setSort}
				sort={sort}
				filter={filter}
				setFilter={setFilter}
				page={page}
				setPage={setPage}
				isLoading={isLoading}
				error={error}
				meta={data?.meta}
				setPerPage={setPerPage}
				searchFields={searchFields}
			/>
		</div>
	);
}
