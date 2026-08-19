"use client";

import { Building2 } from "lucide-react";

import { Field } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useManagedStores } from "@/hooks/use-store-management";
import { useAuthStore } from "@/stores/authStore";

type Props = {
	value?: number;
	onChange: (storeId: number) => void;
	disabled?: boolean;
};

/**
 * The store picker on operator-facing forms.
 *
 * Call sites render this only when `canSelectStore`, but the query was
 * hardcoded `enabled: true`, so every mount of every form fired `/stores` —
 * a request an owner is refused. It is gated here too so a call site cannot
 * get it wrong.
 */
export default function StoreFormField({ value, onChange, disabled }: Props) {
	const canSelectStore = useAuthStore(
		(state) => state.user?.role?.slug === "superadmin",
	);

	const { data, isLoading } = useManagedStores(
		{ page: 1, perPage: 100, sort: "name" },
		canSelectStore,
	);

	return (
		<Field>
			<Label htmlFor="store_id" className="flex items-center gap-2">
				<Building2 className="size-4" /> Store
			</Label>
			<Select
				value={value ? String(value) : ""}
				onValueChange={(next) => {
					if (next) onChange(Number(next));
				}}
			>
				<SelectTrigger id="store_id" className="w-full" disabled={disabled || isLoading}>
					<SelectValue placeholder={isLoading ? "Loading stores..." : "Select a store"} />
				</SelectTrigger>
				<SelectContent>
					{data?.data.map((store) => (
						<SelectItem key={store.id} value={String(store.id)}>
							{store.name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</Field>
	);
}
