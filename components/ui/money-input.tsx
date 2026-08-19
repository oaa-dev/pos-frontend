"use client";

import { Input } from "@/components/ui/input";
import * as React from "react";

type Props = Omit<
	React.ComponentProps<"input">,
	"value" | "onChange" | "type" | "step" | "inputMode"
> & {
	value: number | string | null | undefined;
	/**
	 * Fired on every keystroke that parses, and again on blur with the value
	 * settled to `scale`. Live because a POS shows change due as cash is
	 * typed; deferring to blur alone would freeze that until focus moved.
	 */
	onValueChange: (value: number) => void;
	/** Decimal places the value settles to on blur. 2 for peso, 4 for cost. */
	scale?: number;
};

/**
 * A money field that cannot be nudged.
 *
 * `type="number"` renders spinner arrows and responds to the scroll wheel, so
 * a stray click or a scroll over a focused field silently changes the amount
 * by one step. On a payment or a cost that is a real ₱0.01 error that nothing
 * downstream can detect — it is a plausible figure, just not the one anybody
 * typed. This is the likeliest origin of the 10.99 traced during the audit,
 * where the whole backend pipeline was faithful to a value that arrived wrong.
 *
 * `inputMode="decimal"` keeps the numeric keypad on a phone without any of
 * that, which matters because the terminal is often a tablet.
 *
 * The draft is held as text while typing so intermediate states ("", "12.",
 * ".5") stay editable rather than being coerced on every keystroke, and it is
 * parsed once on blur.
 */
export function MoneyInput({
	value,
	onValueChange,
	scale = 2,
	onBlur,
	onFocus,
	className,
	...props
}: Props) {
	const [draft, setDraft] = React.useState<string | null>(null);

	// While focused the draft owns the field; otherwise it mirrors the prop, so
	// a value changed elsewhere (a reset, a recalculated total) still shows.
	const display = draft ?? (value === null || value === undefined ? "" : String(value));

	return (
		<Input
			{...props}
			type="text"
			inputMode="decimal"
			className={className}
			value={display}
			onFocus={(event) => {
				setDraft(display);
				onFocus?.(event);
			}}
			onChange={(event) => {
				const next = event.target.value;

				// Digits, at most one dot, optional leading minus. Anything else
				// is dropped rather than rejected, so a fat-fingered character
				// does not eat the keystroke.
				if (next !== "" && !/^-?\d*\.?\d*$/.test(next)) {
					return;
				}

				setDraft(next);

				// Live, so a change-due readout tracks the keystrokes. An
				// intermediate like "12." parses to 12, which is what the
				// operator has typed so far.
				const parsed = Number.parseFloat(next);
				onValueChange(Number.isFinite(parsed) ? parsed : 0);
			}}
			onBlur={(event) => {
				const parsed = Number.parseFloat(draft ?? "");
				const settled = Number.isFinite(parsed)
					? Number.parseFloat(parsed.toFixed(scale))
					: 0;

				setDraft(null);
				onValueChange(settled);
				onBlur?.(event);
			}}
		/>
	);
}
