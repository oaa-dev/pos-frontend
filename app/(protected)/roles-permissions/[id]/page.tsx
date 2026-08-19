"use client";

import { use } from "react";

import { useRole } from "@/hooks/use-role";
import RoleForm from "../role-form";

/**
 * Next 16 hands route params as a Promise, so they are unwrapped with `use()`
 * rather than read directly off the props object.
 */
export default function EditRolePage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const { data, isLoading } = useRole(Number(id));

	return <RoleForm role={data?.data} isLoadingRole={isLoading} />;
}
