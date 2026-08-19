import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiErrorMessage } from "@/lib/api-error";
import { stockTransferService } from "@/services/stock-transfer-service";
import { CreateStockTransferRequest, DatatableParams } from "@/types";

export function useStockTransfers(params: DatatableParams) {
	return useQuery({
		queryKey: ["stock-transfers", params],
		queryFn: () => stockTransferService.list(params),
	});
}

/**
 * Creating a transfer **moves the stock** — there is no send or receive step
 * any more — so this invalidates the inventory caches as well as the transfer
 * list. It previously invalidated only the list, which was correct while create
 * merely recorded an intention; a stale stock level after a transfer is the
 * number the tindera acts on.
 *
 * `["inventory"]` is the prefix every stock, movement and batch query shares,
 * so the one key covers all three tabs. `["reorder"]` is separate and matters
 * too: moving stock changes what each branch needs to buy.
 */
export function useCreateStockTransfer() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateStockTransferRequest) =>
			stockTransferService.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["stock-transfers"] });
			queryClient.invalidateQueries({ queryKey: ["inventory"] });
			queryClient.invalidateQueries({ queryKey: ["reorder"] });
			toast.success("Transfer complete — the stock has moved");
		},
		onError: (error: unknown) => {
			toast.error(apiErrorMessage(error, "Failed to transfer stock"));
		},
	});
}
