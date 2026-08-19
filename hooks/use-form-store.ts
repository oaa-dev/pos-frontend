"use client";

import { useState } from "react";

import { useAuthStore } from "@/stores/authStore";

/** Store submitted by a create/edit dialog. */
export function useFormStore(initialStoreId?: number | null) {
	const user = useAuthStore((state) => state.user);
	const [selectedStoreId, setSelectedStoreId] = useState<number>();

	return {
		storeId: selectedStoreId ?? initialStoreId ?? user?.store?.id,
		setStoreId: setSelectedStoreId,
		canSelectStore: user?.role?.slug === "superadmin",
	};
}
