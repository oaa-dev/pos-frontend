"use client";

import { useEffect, useRef } from "react";

/**
 * A barcode scanner is a keyboard wedge: it types the code far faster than a
 * person can and ends with Enter.
 *
 * Distinguishing a scan from typing is the whole job. Keystrokes are buffered
 * and only treated as a scan when they arrive faster than `maxIntervalMs`
 * apart and terminate in Enter — otherwise a tindera typing "8" then pressing
 * Enter would fire a lookup for "8".
 */
export function useBarcodeScanner(
	onScan: (code: string) => void,
	options: { minLength?: number; maxIntervalMs?: number; enabled?: boolean } = {},
) {
	const { minLength = 4, maxIntervalMs = 30, enabled = true } = options;

	const buffer = useRef("");
	const lastKeyAt = useRef(0);
	const onScanRef = useRef(onScan);

	// Keep the callback current without re-binding the listener on every render.
	useEffect(() => {
		onScanRef.current = onScan;
	}, [onScan]);

	useEffect(() => {
		if (!enabled) return;

		const handler = (event: KeyboardEvent) => {
			const target = event.target as HTMLElement | null;

			// Never swallow keystrokes meant for a field the user is filling in.
			if (
				target &&
				(target.tagName === "INPUT" ||
					target.tagName === "TEXTAREA" ||
					target.isContentEditable)
			) {
				return;
			}

			const now = Date.now();
			const elapsed = now - lastKeyAt.current;
			lastKeyAt.current = now;

			if (event.key === "Enter") {
				const code = buffer.current;
				buffer.current = "";

				if (code.length >= minLength) {
					event.preventDefault();
					onScanRef.current(code);
				}

				return;
			}

			// A human pause means whatever came before was not a scan.
			if (elapsed > maxIntervalMs) {
				buffer.current = "";
			}

			if (event.key.length === 1) {
				buffer.current += event.key;
			}
		};

		window.addEventListener("keydown", handler);

		return () => window.removeEventListener("keydown", handler);
	}, [enabled, minLength, maxIntervalMs]);
}
