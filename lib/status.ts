import { Status } from "@/types";

/**
 * The two cases of the backend's `StatusEnum`.
 *
 * Distinct from `lib/user-status.ts`, which covers `AccountStatusEnum` and its
 * extra `suspended`/`blocked` cases. Only `users` uses that one; branches,
 * suppliers, products, discount types, categories, units and stores all use
 * this.
 *
 * Centralised because these fields used to be `is_active` booleans and each
 * screen rendered them its own way — a coloured dot on branches, a badge on
 * suppliers, and `"1"`/`"0"` strings in the filter dropdowns.
 */
export const STATUSES: readonly Status[] = ["active", "inactive"] as const;

export const STATUS_LABELS: Record<Status, string> = {
	active: "Active",
	inactive: "Inactive",
};

/** Dot colour per status, for the table badge. */
export const STATUS_DOT: Record<Status, string> = {
	active: "bg-emerald-500 ring-emerald-500/20",
	inactive: "bg-muted-foreground ring-muted-foreground/20",
};

export const STATUS_IS_MUTED: Record<Status, boolean> = {
	active: false,
	inactive: true,
};

/** Options for a `SearchField` dropdown or a form select. */
export const STATUS_OPTIONS = STATUSES.map((status) => ({
	value: status,
	label: STATUS_LABELS[status],
}));

/** Narrows an arbitrary API string to a known status, defaulting to inactive. */
export function toStatus(value: unknown): Status {
	return value === "active" ? "active" : "inactive";
}
