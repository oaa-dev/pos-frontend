import { branchService } from "@/services/branch-service";
import {
	CreateBranchRequest,
	DatatableParams,
	UpdateBranchRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-error";
import { useAuthStore } from "@/stores/authStore";

export function useBranches(params: DatatableParams) {
	return useQuery({
		queryKey: ["branches", params],
		queryFn: () => branchService.list(params),
	});
}

/**
 * Unpaginated list for select inputs.
 *
 * Reads `/branches/dropdown`, which carries no permission and is narrowed
 * server-side to the actor's assigned branches within their own store — so a
 * picker can no longer offer another customer's branches, which `/branches`
 * did for anyone holding `branches.view-all` and sending no `filter[store_id]`.
 * `storeId` still narrows, but only for the platform operator. Both endpoints
 * put the rows at `data`, so call sites are unaffected.
 */
export function useBranchOptions(storeId?: number) {
	return useQuery({
		queryKey: ["branches", "options", storeId],
		queryFn: () => branchService.options(storeId),
		staleTime: 1000 * 60 * 5,
	});
}

/**
 * The branch selector's answer to "does this person have a choice?".
 *
 * `GET /branches` is already branch-scoped server-side: `BranchRepository`
 * implements `BranchScopedInterface`, so anyone without `branches.view-all`
 * sees only the branches they are assigned to.
 *
 * Confinement is therefore two conditions, not one. Counting the rows answers
 * "how many branches exist for me right now"; it does **not** answer "am I
 * locked to this one". An owner holding `branches.view-all` is never locked —
 * she opens a second branch and the same control has to work — so counting
 * alone greyed out the till for every single-branch store, which is most of
 * them on day one. A tindera assigned to one branch is genuinely locked, and
 * still gets the disabled control.
 *
 * When `isConfined`, screens keep the dropdown but render it **disabled** with
 * that branch selected. The control stays where the eye expects it and says
 * which branch the figures belong to; it simply cannot be changed. The one
 * thing to avoid is leaving it enabled on an "All branches" placeholder while
 * the data underneath is already narrowed to one — a label contradicting its
 * own rows.
 */
export function useAssignedBranch(storeId?: number) {
	const query = useBranchOptions(storeId);
	const branches = query.data?.data ?? [];
	const only = branches.length === 1 ? branches[0] : undefined;

	// Read after hydration only. Zustand rehydrates from localStorage after
	// first render, so an early read sees no permissions and would lock the
	// owner out of her own selector until something else re-rendered.
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const canSeeAllBranches = useAuthStore((state) =>
		state.hasPermission("branches.view-all"),
	);
	const locked = hasHydrated ? !canSeeAllBranches : true;

	return {
		...query,
		branches,
		only,
		isConfined: locked && only !== undefined,
	};
}

export function useBranch(id: number) {
	return useQuery({
		queryKey: ["branch", id],
		queryFn: () => branchService.show(id),
		enabled: !!id,
	});
}

export function useCreateBranch() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateBranchRequest) => branchService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["branches"] });
			toast.success("Branch created successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to create branch"));
		},
	});
}

export function useUpdateBranch() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: number } & UpdateBranchRequest) =>
			branchService.update(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["branches"] });
			toast.success("Branch updated successfully");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to update branch"));
		},
	});
}

export function useAssignBranchUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			branchId,
			userId,
			isPrimary,
		}: {
			branchId: number;
			userId: number;
			isPrimary?: boolean;
		}) => branchService.assignUser(branchId, userId, isPrimary),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["branches"] });
			queryClient.invalidateQueries({ queryKey: ["branch", variables.branchId] });
			toast.success("Tindera assigned to branch");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to assign user"));
		},
	});
}

export function useUnassignBranchUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ branchId, userId }: { branchId: number; userId: number }) =>
			branchService.unassignUser(branchId, userId),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["branches"] });
			queryClient.invalidateQueries({ queryKey: ["branch", variables.branchId] });
			toast.success("Tindera removed from branch");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to remove user"));
		},
	});
}
