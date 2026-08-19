import { slugify } from "@/schemas";
/**
 * Mirrors the Laravel API. Field names are snake_case throughout because the
 * API is — there is no transform layer between the two.
 */

/** Generic active/inactive, used by roles and permissions. */
export type Status = "active" | "inactive";

/** What `users.status` actually holds — AccountStatusEnum on the backend. */
export type AccountStatus = "active" | "inactive" | "suspended" | "blocked";

export type Gender = "male" | "female" | "other";

/** The `App\Traits\ApiResponse` envelope. */
export type ApiResponse<T> = {
	success: boolean;
	message: string;
	data: T;
};

/**
 * `paginatedResponse` spreads the paginator into the envelope, so rows sit at
 * `data` — not `data.data`.
 */
export type PaginatedApiResponse<T> = {
	success: boolean;
	message: string;
	data: T[];
	links: PaginationLinks;
	meta: PaginationMeta;
};

export type PaginationLinks = {
	first: string | null;
	last: string | null;
	prev: string | null;
	next: string | null;
};

export type PaginationMeta = {
	total: number;
	per_page: number;
	current_page: number;
	last_page: number;
	from: number | null;
	to: number | null;
};

export type ApiError = {
	message: string;
	errors?: Record<string, string[]>;
};

// --- RBAC ------------------------------------------------------------------

/**
 * Permission names are `module.action`; the API splits them out so the role
 * editor's grid does not have to re-parse the string.
 */
export type PermissionResponse = {
	id: number;
	name: string;
	module: string;
	action: string;
	description: string | null;
	status: Status;
};

export type PermissionGroupResponse = {
	id: number;
	name: string;
	description: string | null;
	status: Status;
	permissions: PermissionResponse[];
};

export type RoleResponse = {
	id: number;
	name: string;
	slug: string;
	is_system: boolean;
	status: Status;
	/** Present on list responses. */
	permissions_count?: number;
	/** Present when the role is loaded with its permissions. */
	permissions?: PermissionResponse[];
	created_at?: string;
};

export type CreateRoleRequest = {
	name: string;
	slug?: string;
	permissions: number[];
};

export type UpdateRoleRequest = {
	name?: string;
	slug?: string;
	permissions?: number[];
};

// --- Address ---------------------------------------------------------------

export type RegionResponse = { id: number; psgc_code: string; name: string };
export type ProvinceResponse = { id: number; psgc_code: string; name: string };
export type CityResponse = { id: number; psgc_code: string; name: string };
export type BarangayResponse = { id: number; psgc_code: string; name: string };

export type AddressResponse = {
	id: number;
	region_id: number;
	province_id: number | null;
	city_id: number;
	barangay_id: number;
	address_line: string | null;
	postal_code: string | null;
	type: string | null;
	is_default: boolean;
	region?: RegionResponse;
	province?: ProvinceResponse;
	city?: CityResponse;
	barangay?: BarangayResponse;
};

// --- Users -----------------------------------------------------------------

export type UserProfileResponse = {
	id: number;
	user_id: number;
	firstname: string;
	lastname: string;
	middlename?: string | null;
	suffix?: string | null;
	salutation?: string | null;
	gender?: Gender | null;
	birthdate?: string | null;
	photo_url?: string | null;
	address?: AddressResponse | null;
};

/**
 * A user has at most one role — `users.role_id` is a nullable FK. Users created
 * through /auth/register have none until an admin assigns one, so `role` is
 * null for them, and absent entirely when the relation was not loaded.
 */
export type UserResponse = {
	id: number;
	name: string;
	email: string;
	phone_number?: string | null;
	profile?: UserProfileResponse | null;
	role?: RoleResponse | null;
	/**
	 * Optional, and it has to stay that way. A session persisted to
	 * localStorage before the store field existed carries no `store` key, and
	 * it stays absent until `useUser()` refetches `/auth/me`. Anything reading
	 * this must render a fallback rather than assume it is there.
	 */
	store?: StoreResponse;
	status: AccountStatus;
	created_at: string;
};

export type CreateUserRequest = {
	/** Required — the store whose `store_users` row this account gets. */
	store_id: number;
	firstname: string;
	lastname: string;
	email: string;
	phone_number?: string;
	role_id?: number | null;
};

export type UpdateUserRequest = {
	firstname?: string;
	lastname?: string;
	email?: string;
	phone_number?: string | null;
	role_id?: number | null;
	birthdate?: string | null;
};

// --- Auth ------------------------------------------------------------------

export type LoginRequest = {
	email: string;
	password: string;
};

export type LoginResponse = {
	user: UserResponse;
	token: string;
};

export type RegisterRequest = {
	/** Optional: the backend names the shop after the registrant when blank. */
	store_name?: string;
	firstname: string;
	lastname: string;
	email: string;
	password: string;
	password_confirmation: string;
	phone_number?: string;
};

/**
 * Registration opens a store and makes the registrant its owner, then returns
 * the same envelope as login — so signing up logs you in.
 */
export type RegisterResponse = LoginResponse;

// --- Store -----------------------------------------------------------------

/**
 * The tenant: one sari-sari business. `deleted_at` is deliberately not exposed
 * by the API, and `slug` is read-only — it is the one globally unique handle a
 * store has, so `PATCH /store` refuses to move it.
 */
export type StoreResponse = {
	id: number;
	name: string;
	description: string | null;
	slug: string;
	owner_name: string | null;
	phone: string | null;
	logo_url: string | null;
	status: Status;
	/**
	 * Present only where the API loaded it — the management listing does,
	 * `GET /store` does not. **Null is a real state**, not an error: a store
	 * opened by the operator has no owner until one is added, and the
	 * management screen keys off exactly that to offer the action.
	 */
	owner?: UserResponse | null;
	created_at?: string;
};

/** What a store's own owner may change. */
/** The owner's own store. `status` and `slug` are absent by construction. */
export type UpdateStoreRequest = {
	description?: string | null;
	name?: string;
	owner_name?: string | null;
	phone?: string | null;
};

// --- Store management (operator) -------------------------------------------

/** Opening a store, including the user account that will run it. */
export type CreateStoreRequest = {
	name: string;
	description?: string | null;
	status?: Status;
	account?: AddStoreOwnerRequest;
};

/** Wider than UpdateStoreRequest by `status` — suspension is the operator's. */
export type UpdateManagedStoreRequest = {
	name?: string;
	description?: string | null;
	owner_name?: string | null;
	phone?: string | null;
	status?: Status;
};

export type AddStoreOwnerRequest = {
	firstname: string;
	lastname: string;
	email: string;
	password: string;
	password_confirmation: string;
	phone_number?: string;
};

export type AddStoreOwnerResponse = {
	store: StoreResponse;
	owner: UserResponse;
};

// --- Datatable -------------------------------------------------------------

export type DatatableParams = {
	page?: number;
	perPage?: number;
	sort?: string;
	storeId?: number;
	/**
	 * Spatie `include=` — a comma-separated relation path list. Every path must
	 * be in the repository's `allowedIncludes()` or the request 400s, so this is
	 * opt-in per call rather than something the datatable sets.
	 */
	include?: string;
	filters?: Record<string, string | number | undefined>;
};

/** What the datatable toolbar produces and `filter[...]` params consume. */
export type DatatableFilters = Record<string, string | number | undefined>;

export type SearchField = {
	type: "text" | "select" | "date-range" | "number" | "checkbox" | "radio";
	name: string;
	id: string;
	placeholder?: string;
	options?: { value: string; label: string }[];
};

// --- Branches --------------------------------------------------------------

export type BranchResponse = {
	id: number;
	store_id: number;
	name: string;
	code: string;
	phone: string | null;
	status: Status;
	opened_at: string | null;
	/** Present when loaded; explicitly null when the branch has no address. */
	address?: AddressResponse | null;
	users?: UserResponse[];
	users_count?: number;
	created_at?: string;
};

/** Nested address accepted by the branch endpoints; province_id is null in NCR. */
export type AddressPayload = {
	region_id: number;
	province_id: number | null;
	city_id: number;
	barangay_id: number;
	address_line?: string | null;
	postal_code?: string | null;
	type?: string;
	is_default?: boolean;
};

export type UpdateUserProfileRequest = {
	firstname?: string;
	lastname?: string;
	birthdate?: string | null;
	address?: AddressPayload;
};

export type ResetUserPasswordRequest = {
	new_password: string;
	new_password_confirmation: string;
};

export type CreateBranchRequest = {
	/** Required by the API — the store the branch is opened in. */
	store_id: number;
	name: string;
	code?: string;
	phone?: string | null;
	status?: Status;
	opened_at?: string | null;
	/** Omit entirely to leave the branch's address untouched. */
	address?: AddressPayload;
};

export type UpdateBranchRequest = Partial<CreateBranchRequest>;

// --- Catalogue primitives --------------------------------------------------

export type UnitResponse = {
	id: number;
	name: string;
	abbreviation: string;
	/** True for weighed goods; false makes suggested quantities come out whole. */
	allows_fraction: boolean;
};

export type CreateUnitRequest = {
	name: string;
	/** Derived from the name server-side when omitted. */
	abbreviation?: string | null;
	allows_fraction?: boolean;
};

export type UpdateUnitRequest = Partial<CreateUnitRequest>;

export type CategoryResponse = {
	id: number;
	store_id: number;
	name: string;
	slug: string;
	parent_id: number | null;
	parent?: CategoryResponse | null;
	children?: CategoryResponse[];
};

export type CreateCategoryRequest = {
	store_id: number;
	name: string;
	slug?: string;
	parent_id?: number | null;
};

export type UpdateCategoryRequest = Partial<CreateCategoryRequest>;

// --- Products --------------------------------------------------------------

/** Per-product eligibility — the senior/PWD discount is not blanket. */
/**
 * A sellable unit. `conversion_factor` is how many base units this one is
 * worth: coffee based in sachet has sachet=1, strip=10, box=100.
 */
export type ProductUnitResponse = {
	id: number;
	unit_id: number;
	unit?: UnitResponse;
	/**
	 * The code printed on this unit — a box barcode sells a box. Null for
	 * units with nothing printed on them, which is most of them.
	 */
	barcode: string | null;
	conversion_factor: string;
	selling_price: string;
	is_base: boolean;
	is_default_sale_unit: boolean;
	sort_order: number;
};

export type ProductResponse = {
	id: number;
	store_id: number;
	name: string;
	sku: string | null;
	category_id: number | null;
	base_unit_id: number;
	is_perishable: boolean;
	is_favorite: boolean;
	favorite_sort: number;
	status: Status;
	image_path: string | null;
	image_url: string | null;
	category?: CategoryResponse | null;
	base_unit?: UnitResponse;
	units?: ProductUnitResponse[];
	created_at?: string;
};

export type ProductUnitInput = {
	unit_id: number;
	barcode?: string | null;
	conversion_factor: number;
	selling_price: number;
	is_base: boolean;
	is_default_sale_unit: boolean;
	sort_order?: number;
};

export type CreateProductRequest = {
	/** Required by the API — the store the product belongs to. */
	store_id: number;
	name: string;
	sku?: string | null;
	category_id?: number | null;
	base_unit_id: number;
	is_perishable?: boolean;
	is_favorite?: boolean;
	favorite_sort?: number;
	status?: Status;
	/** Optional: units are set up in their own dialog after the product exists. */
	units?: ProductUnitInput[];
};

export type UpdateProductRequest = Partial<CreateProductRequest>;

// --- Inventory -------------------------------------------------------------

export type StockMovementType =
	| "opening_balance"
	| "purchase_receipt"
	| "sale"
	| "sale_void"
	| "return_in"
	| "supplier_return_out"
	| "adjustment_in"
	| "adjustment_out"
	| "transfer_in"
	| "transfer_out"
	| "spoilage"
	| "expiry_writeoff"
	| "personal_use"
	| "freebie"
	| "repack_in"
	| "repack_out"
	| "consignment_in"
	| "consignment_return";

export type StockAdjustmentReason =
	| "physical_count"
	| "spoilage"
	| "expired"
	| "damaged"
	| "theft"
	| "personal_use"
	| "freebie"
	| "supplier_return"
	| "correction";

/**
 * `average_cost` and `unit_cost` are absent unless the viewer holds
 * `products.cost` — a tindera must never see the markup.
 */
export type BranchProductStockResponse = {
	id: number;
	branch_id: number;
	product_id: number;
	quantity_on_hand: string;
	average_cost?: string;
	reorder_point: string;
	reorder_quantity: string;
	is_low: boolean;
	last_counted_at: string | null;
	product?: ProductResponse;
	branch?: BranchResponse;
};

export type StockMovementResponse = {
	id: number;
	ulid: string;
	branch_id: number;
	product_id: number;
	quantity_entered: string;
	/** Signed, always in the product's base unit. */
	quantity_base: string;
	type: StockMovementType;
	batch_id: number | null;
	/** Per *base* unit — what FIFO costs against. Withheld without `products.cost`. */
	unit_cost?: string;
	/** What was typed, against the unit picked. Withheld without `products.cost`. */
	unit_cost_entered?: string | null;
	note: string | null;
	occurred_at: string;
	product?: ProductResponse;
	product_unit?: ProductUnitResponse;
	user?: UserResponse;
};

export type ProductBatchResponse = {
	id: number;
	branch_id: number;
	product_id: number;
	batch_code: string | null;
	expiry_date: string | null;
	/** Negative once expired. Null for goods that never expire. */
	days_to_expiry: number | null;
	quantity_remaining: string;
	unit_cost?: string;
	status: string;
	received_at: string;
	product?: ProductResponse;
};

export type ReceiveStockRequest = {
	/** Naming a supplier or a payment makes this a delivery, not a count. */
	supplier_id?: number | null;
	/** Only `drawer` charges the till. */
	paid_from?: PaidFrom | null;
	branch_id: number;
	product_id: number;
	product_unit_id: number;
	quantity: number;
	unit_cost?: number;
	expiry_date?: string | null;
	batch_code?: string | null;
	note?: string | null;
};

export type StockAdjustmentItemInput = {
	product_id: number;
	product_unit_id: number;
	/** Signed and non-zero: negative removes stock, positive adds it back. */
	quantity: number;
	note?: string | null;
};

export type StockAdjustmentRequest = {
	branch_id: number;
	reason: StockAdjustmentReason;
	note?: string | null;
	items: StockAdjustmentItemInput[];
};

// --- Customers -------------------------------------------------------------

export type CustomerResponse = {
	id: number;
	store_id: number | null;
	name: string;
	/** Palayaw — how the tindera actually searches. */
	nickname: string | null;
	phone: string | null;
	branch_id: number | null;
	current_balance: string;
	/** Blocked from taking any further credit. */
	is_blocked: boolean;
	notes: string | null;
	created_at?: string;
};

export type CreateCustomerRequest = {
	store_id?: number;
	name: string;
	nickname?: string | null;
	phone?: string | null;
	branch_id?: number | null;
	is_blocked?: boolean;
	notes?: string | null;
};

export type UpdateCustomerRequest = Partial<CreateCustomerRequest>;

// --- Sales -----------------------------------------------------------------

export type PaymentMethod = "cash" | "gcash" | "credit";

export type SaleDiscountType =
	| "manual"
	| "promotional"
	| "senior"
	| "pwd"
	| "employee"
	| "wholesale";

export type SaleItemResponse = {
	id: number;
	product_id: number;
	product_unit_id: number;
	/** Snapshots — a reprint must read the same next year. */
	product_name: string;
	unit_name: string;
	quantity: string;
	quantity_base: string;
	unit_price: string;
	line_discount: string;
	line_total: string;
	/** Absent unless the viewer holds products.cost. */
	unit_cost?: string;
	gross_profit?: string;
};

export type SalePaymentResponse = {
	id: number;
	method: PaymentMethod;
	amount: string;
	reference_no: string | null;
};

export type SaleDiscountResponse = {
	id: number;
	sale_item_id: number | null;
	type: SaleDiscountType;
	percentage: string;
	amount: string;
	amount_before: string;
	amount_after: string;
	id_number: string | null;
	customer_name: string | null;
	reason: string | null;
};

export type SaleResponse = {
	id: number;
	uuid: string;
	sale_number: string;
	branch_id: number;
	cash_drawer_session_id: number;
	customer_id: number | null;
	status: "completed" | "voided";
	subtotal: string;
	discount_total: string;
	total: string;
	amount_tendered: string;
	change_due: string;
	credit_amount: string;
	sold_at: string;
	voided_at: string | null;
	void_reason: string | null;
	customer?: CustomerResponse | null;
	items?: SaleItemResponse[];
	payments?: SalePaymentResponse[];
	discounts?: SaleDiscountResponse[];
};

export type CreateSaleRequest = {
	/** Generated once per cart; the idempotency key. */
	uuid: string;
	branch_id: number;
	customer_id?: number | null;
	amount_tendered?: number;
	items: {
		product_id: number;
		product_unit_id: number;
		quantity: number;
		unit_price?: number;
		line_discount?: number;
	}[];
	payments: {
		method: PaymentMethod;
		amount: number;
		reference_no?: string | null;
	}[];
	discounts?: {
		type: SaleDiscountType;
		percentage?: number;
		amount?: number;
		id_number?: string | null;
		customer_name?: string | null;
		reason?: string | null;
	}[];
};

// --- Shifts ----------------------------------------------------------------

export type CashDrawerSessionResponse = {
	id: number;
	branch_id: number;
	user_id: number;
	opened_at: string;
	opening_float: string;
	closed_at: string | null;
	closing_counted: string | null;
	expected_cash: string | null;
	variance: string | null;
	status: "open" | "closed";
	closing_notes: string | null;
	branch?: BranchResponse;
	user?: UserResponse;
};

export type CashMovementType =
	| "float_in"
	| "store_expense"
	| "supplier_payment"
	| "owner_withdrawal"
	| "petty_cash"
	| "drop"
	| "gcash_cash_in"
	| "gcash_cash_out"
	| "paid_in"
	| "paid_out";

// --- Suspensions -----------------------------------------------------------

export type SaleSuspensionResponse = {
	id: number;
	branch_id: number;
	label: string | null;
	payload: {
		uuid?: string | null;
		items: {
			product_id: number;
			product_unit_id: number;
			quantity: number;
			unit_price: string;
			product_name?: string | null;
			unit_name?: string | null;
			line_discount?: string | number | null;
			discount_eligible?: boolean | null;
			conversion_factor?: string | number | null;
		}[];
		customer?: CustomerResponse | null;
		discount?: {
			type: SaleDiscountType;
			percentage?: number;
			amount?: number;
			id_number?: string;
			customer_name?: string;
			reason?: string;
		} | null;
	};
	item_count: number;
	status: "suspended" | "resumed" | "discarded";
	suspended_at: string;
	expires_at: string;
	is_expired: boolean;
	seconds_remaining: number;
	resumed_at: string | null;
	user?: UserResponse;
};

// --- Credit / utang --------------------------------------------------------

export type CreditTransactionType =
	| "charge"
	| "payment"
	| "adjustment"
	| "writeoff";

export type CreditTransactionResponse = {
	id: number;
	customer_id: number;
	branch_id: number | null;
	type: CreditTransactionType;
	amount: string;
	/** Running balance immediately after this row — what a statement prints. */
	balance_after: string;
	/** How much of a charge is still unsettled. Zero on payments. */
	outstanding: string;
	sale_id: number | null;
	due_date: string | null;
	is_overdue: boolean;
	age_in_days: number;
	note: string | null;
	occurred_at: string;
	customer?: CustomerResponse;
	user?: UserResponse;
};

/** Outstanding charges bucketed by age, for the collections view. */
export type CreditAging = {
	current: string;
	days_1_7: string;
	days_8_30: string;
	days_31_60: string;
	days_over_60: string;
	total: string;
};

export type CreditStatementResponse = {
	customer: CustomerResponse;
	aging: CreditAging;
	overdue: CreditTransactionResponse[];
	transactions: CreditTransactionResponse[];
};

// --- Suppliers ------------------------------------------------

export type SupplierResponse = {
	id: number;
	store_id: number;
	name: string;
	contact_person: string | null;
	phone: string | null;
	email: string | null;
	notes: string | null;
	status: Status;
	address?: AddressResponse | null;
};

export type CreateSupplierRequest = {
	store_id?: number;
	name: string;
	contact_person?: string | null;
	phone?: string | null;
	email?: string | null;
	notes?: string | null;
	status?: Status;
};







// --- Store expenses --------------------------------------------------------

export type ExpenseCategoryResponse = {
	id: number;
	store_id: number;
	name: string;
	description: string | null;
	status: Status;
};

/**
 * Where money left from. Only `drawer` affects the shift count — it is the
 * one value that emits a cash movement, for both expenses and deliveries.
 */
export type PaidFrom = "drawer" | "owner_pocket" | "bank";

/** @deprecated Use {@link PaidFrom} — kept so existing expense call sites read unchanged. */
export type ExpensePaidFrom = PaidFrom;

export type StoreExpenseResponse = {
	id: number;
	store_id: number;
	branch_id: number;
	expense_category_id: number;
	amount: string;
	description: string | null;
	paid_from: ExpensePaidFrom;
	affects_drawer: boolean;
	cash_drawer_session_id: number | null;
	incurred_at: string;
	is_approved: boolean;
	category?: ExpenseCategoryResponse;
	branch?: BranchResponse;
};

export type CreateStoreExpenseRequest = {
	store_id?: number;
	branch_id: number;
	expense_category_id: number;
	amount: number;
	description?: string | null;
	paid_from?: ExpensePaidFrom;
	supplier_id?: number | null;
	incurred_at?: string | null;
};

export type ExpenseSummary = {
	total: string;
	by_category: Record<string, string>;
};

/** Global, like units — `senior` and `pwd` are what the law says. */
export type DiscountTypeResponse = {
	id: number;
	name: string;
	slug: string;
	/** Null means the amount is keyed in at the till rather than fixed. */
	percentage: string | null;
	requires_identification: boolean;
	/** Statutory rows refuse re-rating and deletion. */
	is_system: boolean;
	status: Status;
	created_at: string;
};

export type CreateDiscountTypeRequest = {
	name: string;
	slug?: string;
	percentage?: number | null;
	requires_identification?: boolean;
	status?: Status;
};

export type UpdateDiscountTypeRequest = Partial<CreateDiscountTypeRequest>;

/** @deprecated Use CreateDiscountTypeRequest. */
export type DiscountTypeRequest = CreateDiscountTypeRequest;

// --- Stock transfers -------------------------------------------------------

/**
 * Stock leaves the origin when a transfer is **sent** and arrives when it is
 * **received**, so goods in transit belong to neither branch.
 */
export type StockTransferStatus = "pending" | "sent" | "received";

export type StockTransferItemResponse = {
	id: number;
	product_id: number;
	product_unit_id: number;
	quantity: string;
	product?: ProductResponse;
	product_unit?: ProductUnitResponse;
};

export type StockTransferResponse = {
	id: number;
	transfer_number: string;
	from_branch_id: number;
	to_branch_id: number;
	status: StockTransferStatus;
	notes: string | null;
	sent_at: string | null;
	received_at: string | null;
	items_count?: number;
	from_branch?: BranchResponse;
	to_branch?: BranchResponse;
	items?: StockTransferItemResponse[];
	created_at?: string;
};

export type CreateStockTransferItemInput = {
	product_id: number;
	product_unit_id: number;
	quantity: number;
};

export type CreateStockTransferRequest = {
	from_branch_id: number;
	to_branch_id: number;
	notes?: string | null;
	items: CreateStockTransferItemInput[];
};

/**
 * One recorded action. Superadmin-only — the listing spans every store.
 *
 * `causer` and `store` are both nullable *and* optional: null when the account
 * was deleted or the action was global, absent when the relation was not
 * loaded. `subject_type` is a class basename, not a full FQCN.
 */
export type ActivityLogResponse = {
	id: number;
	action: string;
	reason: string | null;
	old_values: Record<string, unknown> | null;
	new_values: Record<string, unknown> | null;
	device: string | null;
	ip_address: string | null;
	subject_type: string | null;
	subject_id: number | null;
	user_id: number | null;
	store_id: number | null;
	causer?: { id: number | null; name: string | null; email: string | null } | null;
	store?: { id: number | null; name: string | null } | null;
	created_at: string | null;
};

export type SupportTicketStatus = "open" | "in_progress" | "resolved";
export type SupportCategory = "bug" | "question" | "billing" | "feature";
export type SupportPriority = "low" | "normal" | "high";

export type SupportTicketReplyResponse = {
	id: number;
	body: string;
	user_id: number | null;
	/** Null once the account is deleted; the reply stays in the thread. */
	author?: { id: number | null; name: string | null } | null;
	created_at: string | null;
};

export type SupportTicketResponse = {
	id: number;
	store_id: number;
	subject: string;
	body: string;
	category: SupportCategory;
	category_label: string;
	priority: SupportPriority;
	priority_label: string;
	status: SupportTicketStatus;
	status_label: string;
	attachment_url: string | null;
	last_replied_at: string | null;
	resolved_at: string | null;
	replies_count?: number;
	reporter?: { id: number | null; name: string | null; email: string | null } | null;
	store?: { id: number | null; name: string | null } | null;
	replies?: SupportTicketReplyResponse[];
	created_at: string | null;
};

export type CreateSupportTicketRequest = {
	store_id: number;
	subject: string;
	body: string;
	category: SupportCategory;
	priority: SupportPriority;
};
