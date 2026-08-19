"use client";

import { cn } from "@/lib/utils";
import { STATUS_DOT, STATUS_IS_MUTED, STATUS_LABELS, toStatus } from "@/lib/status";

/**
 * The status dot every list screen renders.
 *
 * One component because branches drew a dot, suppliers drew a badge, and both
 * were reading a boolean that no longer exists.
 */
export default function StatusCell({ value }: { value: unknown }) {
	const status = toStatus(value);

	return (
		<span className="flex items-center gap-2">
			<span
				aria-hidden
				className={cn("size-1.5 shrink-0 rounded-full ring-4", STATUS_DOT[status])}
			/>
			<span className={cn("text-sm", STATUS_IS_MUTED[status] && "text-muted-foreground")}>
				{STATUS_LABELS[status]}
			</span>
		</span>
	);
}
