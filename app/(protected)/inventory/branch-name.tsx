"use client";

import { useBranchOptions } from "@/hooks/use-branch";

/**
 * Names a branch from its id.
 *
 * The movement and batch resources carry only `branch_id` — unlike stocks,
 * which eager-load the relation. Resolving client-side from the branch list
 * that is already cached for every screen avoids both an N+1 and a backend
 * change; there are a handful of branches, and the list is fetched once.
 *
 * Without this the ledger and batch tables show rows from every branch with
 * nothing distinguishing them, which for an owner holding branches.view-all
 * reads as duplicate rows carrying different numbers.
 */
export default function BranchName({ id }: { id: number | null | undefined }) {
	const { data } = useBranchOptions();

	if (id === null || id === undefined) return <span>—</span>;

	const branch = data?.data.find((row) => row.id === id);

	// Falls back to the id rather than an em dash: a branch the list has not
	// loaded yet is not the same as no branch, and showing nothing would hide
	// exactly the ambiguity this column exists to remove.
	return <span>{branch?.name ?? `Branch #${id}`}</span>;
}
