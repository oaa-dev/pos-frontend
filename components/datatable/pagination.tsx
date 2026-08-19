import { PaginationMeta } from "@/types";
import { Button } from "../ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface PaginationProps {
	meta: PaginationMeta;
	page: number;
	setPage: (page: number) => void;
}

export default function Pagination({ meta, page, setPage }: PaginationProps) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 mt-4">
			<div className="flex-1 text-sm text-muted-foreground">
				Showing {meta.from} to {meta.to} of {meta.last_page} total of{" "}
				{meta.total} results
			</div>
			<div className="flex items-center space-x-2">
				<Button
					variant="outline"
					size="sm"
					onClick={() => setPage(Math.max(page - 1, 1))}
					disabled={page <= 1}
				>
					<ChevronLeftIcon />
					Previous
				</Button>

				<Button
					variant="outline"
					size="sm"
					onClick={() => setPage(page + 1)}
					disabled={page >= meta.last_page}
				>
					Next
					<ChevronRightIcon />
				</Button>
			</div>
		</div>
	);
}
