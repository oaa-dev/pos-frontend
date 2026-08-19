/** Peso, the way a price is written on a shelf tag. */
export function peso(amount: string | number | null | undefined): string {
	if (amount === null || amount === undefined) return "—";

	return new Intl.NumberFormat("en-PH", {
		style: "currency",
		currency: "PHP",
	}).format(Number(amount));
}
