export * from "./api";

/**
 * Domain-facing aliases for the wire types, so components can say `User` and
 * `Role` without implying a shape different from what the API returns.
 */
export type { UserResponse as User, RoleResponse as Role } from "./api";

/**
 * Deliberately not aliased to `Store`: `stores/` is zustand in this codebase,
 * and a bare `Store` type would read as client state rather than the tenant.
 */
export type { StoreResponse } from "./api";

export type {
	BranchResponse as Branch,
	ProductResponse as Product,
	ProductUnitResponse as ProductUnit,
	UnitResponse as Unit,
	CategoryResponse as Category,
	CustomerResponse as Customer,
	BranchProductStockResponse as BranchProductStock,
	StockMovementResponse as StockMovement,
	ProductBatchResponse as ProductBatch,
} from "./api";

export type {
	SaleResponse as Sale,
	SaleItemResponse as SaleItem,
	CashDrawerSessionResponse as CashDrawerSession,
	SaleSuspensionResponse as SaleSuspension,
} from "./api";

export type {
	CreditTransactionResponse as CreditTransaction,
	CreditStatementResponse as CreditStatement,
} from "./api";
