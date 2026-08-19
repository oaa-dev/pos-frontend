import { z } from "zod";

export const loginSchema = z.object({
	email: z.string().email("Invalid email address"),
	password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const createUserSchema = z.object({
	lastname: z.string().min(1, "Last name is required"),
	firstname: z.string().min(1, "First name is required"),
	email: z.string().email("Invalid email address"),
	// One role, and optional: a user may be created without one, matching what
	// /auth/register produces.
	role_id: z.number().int().positive().optional(),
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
	lastname: z.string().min(1, "Last name is required"),
	firstname: z.string().min(1, "First name is required"),
	email: z.string().email("Invalid email address"),
	// Nullable rather than optional: clearing a role is a real edit, and the
	// API accepts an explicit null for it.
	role_id: z.number().int().positive().nullable(),
});

export type UpdateUserFormData = z.infer<typeof updateUserSchema>;

export const updateUserStatusSchema = z.object({
	id: z.number().int().positive("ID must be a positive integer"),
	// All four cases of the backend's AccountStatusEnum.
	status: z.enum(["active", "inactive", "suspended", "blocked"], {
		message: "Select a valid status",
	}),
});

export type UpdateUserStatusFormData = z.infer<typeof updateUserStatusSchema>;

export const createRoleSchema = z.object({
	name: z.string().min(1, "Role name is required"),
	slug: z
		.string()
		.min(1, "Slug is required")
		.regex(
			/^[a-z0-9]+(?:-[a-z0-9]+)*$/,
			"Use lowercase letters, numbers and single hyphens",
		),
	// Permission ids, not names — ids survive a rename of the catalogue.
	permissions: z.array(z.number().int().positive()),
});

export type CreateRoleFormData = z.infer<typeof createRoleSchema>;

/** Mirrors the backend's Str::slug() closely enough for a suggestion. */
export function slugify(value: string): string {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export const updateBasicDetailsSchema = z.object({
	lastname: z.string().min(1, "Last name is required"),
	firstname: z.string().min(1, "First name is required"),
	birthdate: z.string().optional(),
	email: z.string().email("Invalid email address"),
	phone_number: z.string().optional(),
});

export type UpdateBasicDetailsFormData = z.infer<
	typeof updateBasicDetailsSchema
>;

export const changePasswordSchema = z
	.object({
		new_password: z.string().min(8, "Password must be at least 8 characters"),
		new_password_confirmation: z.string().min(1, "Confirm the new password"),
	})
	.refine((data) => data.new_password === data.new_password_confirmation, {
		message: "Passwords do not match",
		path: ["new_password_confirmation"],
	});

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

// --- Branches --------------------------------------------------------------

/**
 * Held inside the form rather than in parallel state, so form.reset() re-seeds
 * it on open and no effect has to call setState. Completeness is checked at
 * submit — a partly-filled address is the only invalid shape.
 */
export const addressValueSchema = z.object({
	region_id: z.number().nullable(),
	province_id: z.number().nullable(),
	city_id: z.number().nullable(),
	barangay_id: z.number().nullable(),
	address_line: z.string(),
	postal_code: z.string(),
});

export const branchSchema = z.object({
	name: z.string().min(1, "Branch name is required"),
	address: addressValueSchema,
	// Derived from the name when omitted; the API resolves collisions.
	code: z.string().max(32).optional().or(z.literal("")),
	phone: z.string().max(32).optional().or(z.literal("")),
	status: z.enum(["active", "inactive"]),
	opened_at: z.string().optional().or(z.literal("")),
});

export type BranchFormData = z.infer<typeof branchSchema>;

// --- Products --------------------------------------------------------------

/**
 * The multi-UOM invariants the API enforces, mirrored here so the form fails
 * before a round trip: exactly one base unit at factor 1, exactly one default
 * sale unit, and every factor greater than zero.
 */
export const productUnitSchema = z.object({
	unit_id: z.number().int().positive("Pick a unit"),
	conversion_factor: z.number().gt(0, "Must be greater than zero"),
	selling_price: z.number().min(0, "Cannot be negative"),
	is_base: z.boolean(),
	is_default_sale_unit: z.boolean(),
	sort_order: z.number().int().min(0).optional(),
	// The code printed on this unit. Unique across every unit, so a scan
	// resolves to exactly one thing to sell.
	barcode: z.string().max(64).optional().or(z.literal("")),
});

export const productSchema = z
	.object({
		name: z.string().min(1, "Product name is required"),
		category_id: z.number().int().positive().nullable().optional(),
		base_unit_id: z.number().int().positive("Pick a base unit"),
		is_perishable: z.boolean().optional(),
		is_favorite: z.boolean().optional(),
		favorite_sort: z.number().int().min(0).optional(),
		status: z.enum(["active", "inactive"]).optional(),
		// Optional: a product is created on its own and its selling units are
		// set up afterwards, in their own dialog.
		units: z.array(productUnitSchema).optional(),
	})
	.superRefine((value, ctx) => {
		// Nothing to check until units exist.
		if (!value.units?.length) return;

		const bases = value.units!.filter((unit) => unit.is_base);

		if (bases.length !== 1) {
			ctx.addIssue({
				code: "custom",
				path: ["units"],
				message: "Exactly one unit must be the base unit",
			});
		} else if (bases[0].conversion_factor !== 1) {
			ctx.addIssue({
				code: "custom",
				path: ["units"],
				message: "The base unit must have a conversion factor of 1",
			});
		}

		if (value.units!.filter((unit) => unit.is_default_sale_unit).length !== 1) {
			ctx.addIssue({
				code: "custom",
				path: ["units"],
				message: "Exactly one unit must be the default sale unit",
			});
		}

		const unitIds = value.units!.map((unit) => unit.unit_id);

		if (new Set(unitIds).size !== unitIds.length) {
			ctx.addIssue({
				code: "custom",
				path: ["units"],
				message: "Each unit may only be listed once",
			});
		}
	});

export type ProductFormData = z.infer<typeof productSchema>;

// --- Inventory -------------------------------------------------------------

export const receiveStockSchema = z.object({
	branch_id: z.number().int().positive("Pick a branch"),
	product_id: z.number().int().positive("Pick a product"),
	product_unit_id: z.number().int().positive("Pick a unit"),
	quantity: z.number().gt(0, "Must be greater than zero"),
	unit_cost: z.number().min(0).optional(),
	/** Naming either of these makes the stock-in a delivery rather than a count. */
	supplier_id: z.number().int().positive().optional(),
	paid_from: z.enum(["drawer", "owner_pocket", "bank"]).optional(),
	expiry_date: z.string().optional().or(z.literal("")),
	batch_code: z.string().max(64).optional().or(z.literal("")),
	note: z.string().max(255).optional().or(z.literal("")),
});

export type ReceiveStockFormData = z.infer<typeof receiveStockSchema>;

export const adjustStockSchema = z.object({
	branch_id: z.number().int().positive("Pick a branch"),
	reason: z.enum([
		"physical_count",
		"spoilage",
		"expired",
		"damaged",
		"theft",
		"personal_use",
		"freebie",
		"supplier_return",
		"correction",
	]),
	note: z.string().max(255).optional().or(z.literal("")),
	product_id: z.number().int().positive("Pick a product"),
	product_unit_id: z.number().int().positive("Pick a unit"),
	// Signed and non-zero: negative removes stock, positive adds it back.
	quantity: z
		.number()
		.refine((value) => value !== 0, "Quantity cannot be zero"),
});

export type AdjustStockFormData = z.infer<typeof adjustStockSchema>;

// --- Customers -------------------------------------------------------------

export const customerSchema = z.object({
	name: z.string().min(1, "Pangalan is required"),
	nickname: z.string().max(255).optional().or(z.literal("")),
	phone: z.string().max(32).optional().or(z.literal("")),
	is_blocked: z.boolean(),
	notes: z.string().max(500).optional().or(z.literal("")),
});

export type CustomerFormData = z.infer<typeof customerSchema>;

// --- Suppliers -------------------------------------------------------------

export const supplierSchema = z.object({
	name: z.string().min(1, "Supplier name is required"),
	contact_person: z.string().max(255).optional().or(z.literal("")),
	phone: z.string().max(32).optional().or(z.literal("")),
	email: z.string().email("Invalid email address").optional().or(z.literal("")),
	notes: z.string().max(500).optional().or(z.literal("")),
	status: z.enum(["active", "inactive"]),
});

export type SupplierFormData = z.infer<typeof supplierSchema>;

// --- Expenses --------------------------------------------------------------

export const expenseSchema = z.object({
	branch_id: z.number().int().positive("Pick a branch"),
	expense_category_id: z.number().int().positive("Pick a category"),
	amount: z.number().gt(0, "Must be greater than zero"),
	description: z.string().max(255).optional().or(z.literal("")),
	// Only `drawer` affects the shift count.
	paid_from: z.enum(["drawer", "owner_pocket", "bank"]),
	incurred_at: z.string().optional().or(z.literal("")),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;

/**
 * The selling units dialog owns this on its own.
 *
 * At least one unit, because the dialog exists to set them up — a product can
 * be created with none, but saving this form with none would be a mistake
 * rather than an intent.
 */
export const sellingUnitsSchema = z.object({
	units: z.array(productUnitSchema).min(1, "Add at least one selling unit"),
});

export type SellingUnitsFormData = z.infer<typeof sellingUnitsSchema>;

/**
 * Signup opens a **store** and makes the registrant its owner. It does not
 * create a suki — a customer with an utang balance is recorded by the tindera
 * at the counter and never self-registers, because utang is credit the shop
 * chooses to extend to someone it knows.
 *
 * `password` is min 8 to match Laravel's `Password::defaults()` on the backend.
 * A shorter rule here would let the form submit and come back 422.
 */
export const signupSchema = z
	.object({
		// Optional: the backend names the shop after the registrant when blank.
		store_name: z.string().max(255).optional(),
		firstname: z.string().min(1, "First name is required"),
		lastname: z.string().min(1, "Last name is required"),
		email: z.string().email("Invalid email address"),
		password: z.string().min(8, "Password must be at least 8 characters"),
		password_confirmation: z.string().min(1, "Confirm your password"),
	})
	.refine((data) => data.password === data.password_confirmation, {
		message: "Passwords do not match",
		path: ["password_confirmation"],
	});

export type SignupFormData = z.infer<typeof signupSchema>;

/**
 * The user account that will run a store
 *
 * `password` is min 8 to match Laravel's `Password::defaults()`. A looser rule
 * here lets the form submit and bounce back 422.
 */
export const storeOwnerSchema = z
	.object({
		firstname: z.string().min(1, "First name is required"),
		lastname: z.string().min(1, "Last name is required"),
		email: z.string().email("Invalid email address"),
		phone_number: z.string().optional(),
		password: z.string().min(8, "Password must be at least 8 characters"),
		password_confirmation: z.string().min(1, "Confirm the password"),
	})
	.refine((data) => data.password === data.password_confirmation, {
		message: "Passwords do not match",
		path: ["password_confirmation"],
	});

export type StoreOwnerFormData = z.infer<typeof storeOwnerSchema>;

/** Store details plus the login account created with a new store. */
export const managedStoreSchema = z.object({
	name: z.string().min(1, "Store name is required").max(255),
	description: z.string().max(1000).optional(),
	status: z.enum(["active", "inactive"]),
	account: storeOwnerSchema.optional(),
});

export type ManagedStoreFormData = z.infer<typeof managedStoreSchema>;

export const discountTypeSchema = z.object({
	name: z.string().min(1, "Discount name is required").max(255),
	percentage: z
		.number()
		.min(0, "Percentage cannot be negative")
		.max(100, "Percentage cannot exceed 100")
		.optional(),
	requires_identification: z.boolean().optional(),
	status: z.enum(["active", "inactive"]).optional(),
});

export type DiscountTypeFormData = z.infer<typeof discountTypeSchema>;

export const unitSchema = z.object({
	name: z.string().min(1, "Name is required").max(255),
	abbreviation: z.string().max(32).optional(),
	/** True for weighed goods; false keeps suggested quantities whole. */
	allows_fraction: z.boolean(),
});

export type UnitFormData = z.infer<typeof unitSchema>;

export const categorySchema = z.object({
	name: z.string().min(1, "Name is required").max(255),
	/** "none" rather than null: Base UI selects cannot hold a null value. */
	parent_id: z.string(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;

export const storeSettingsSchema = z.object({
	name: z.string().min(1, "Store name is required").max(255),
	description: z.string().max(1000).optional(),
	owner_name: z.string().max(255).optional(),
	phone: z.string().max(32).optional(),
});

export type StoreSettingsFormData = z.infer<typeof storeSettingsSchema>;

/**
 * A tindera account created from the branch screen.
 *
 * No password field: `UserService` falls back to
 * `config('users.default_password')`, which is what the users create dialog
 * relies on too. The role is not a field either — it is always `tindera`.
 */
export const tinderaAccountSchema = z.object({
	firstname: z.string().min(1, "First name is required").max(255),
	lastname: z.string().min(1, "Last name is required").max(255),
	email: z.string().email("Invalid email address"),
	phone_number: z.string().max(255).optional(),
});

export type TinderaAccountFormData = z.infer<typeof tinderaAccountSchema>;

export const stockTransferSchema = z
	.object({
		from_branch_id: z.number({ message: "Pick an origin branch" }),
		to_branch_id: z.number({ message: "Pick a destination branch" }),
		notes: z.string().max(500).optional(),
		items: z
			.array(
				z.object({
					product_id: z.number(),
					product_name: z.string(),
					product_unit_id: z.number({ message: "Pick a unit" }),
					unit_options: z.array(z.object({ id: z.number(), label: z.string() })),
					quantity: z.number().gt(0, "Quantity must be greater than zero"),
				}),
			)
			.min(1, "Add at least one item"),
	})
	// Checked here as well as server-side: a transfer to the branch it came
	// from moves nothing and is always a mistake.
	.refine((data) => data.from_branch_id !== data.to_branch_id, {
		message: "The destination must be a different branch",
		path: ["to_branch_id"],
	});

export type StockTransferFormData = z.infer<typeof stockTransferSchema>;

/**
 * A ticket the owner files. `store_id` is not here — it comes from
 * `useFormStore()` and the API re-checks membership regardless, so putting it
 * in the form would only offer a field nobody may change.
 */
export const supportTicketSchema = z.object({
	subject: z.string().min(3, "Give it a short title").max(160),
	body: z.string().min(10, "Describe what happened").max(5000),
	category: z.enum(["bug", "question", "billing", "feature"]),
	priority: z.enum(["low", "normal", "high"]),
});

export type SupportTicketFormData = z.infer<typeof supportTicketSchema>;
