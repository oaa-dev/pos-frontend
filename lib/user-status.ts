import { AccountStatus } from "@/types";

/**
 * The four cases of the backend's AccountStatusEnum.
 *
 * These live in one place because they previously did not: the table cell and
 * the row actions each coerced status down to active/inactive independently,
 * so a suspended or blocked user rendered as "Active".
 */
export const ACCOUNT_STATUSES: readonly AccountStatus[] = [
	"active",
	"inactive",
	"suspended",
	"blocked",
] as const;

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
	active: "Active",
	inactive: "Inactive",
	suspended: "Suspended",
	blocked: "Blocked",
};

/** Dot colour per status, for the table badge. */
export const ACCOUNT_STATUS_DOT: Record<AccountStatus, string> = {
	active: "bg-emerald-500 ring-emerald-500/20",
	inactive: "bg-muted-foreground ring-muted-foreground/20",
	suspended: "bg-amber-500 ring-amber-500/20",
	blocked: "bg-destructive ring-destructive/20",
};

/** Statuses that read as "not currently usable", shown in muted text. */
export const ACCOUNT_STATUS_IS_MUTED: Record<AccountStatus, boolean> = {
	active: false,
	inactive: true,
	suspended: false,
	blocked: false,
};

export const ACCOUNT_STATUS_OPTIONS = ACCOUNT_STATUSES.map((status) => ({
	value: status,
	label: ACCOUNT_STATUS_LABELS[status],
}));

/** Narrows an arbitrary API string to a known status, defaulting to inactive. */
export function toAccountStatus(value: string): AccountStatus {
	return (ACCOUNT_STATUSES as readonly string[]).includes(value)
		? (value as AccountStatus)
		: "inactive";
}
