import api from "@/lib/axios";
import {
	ApiResponse,
	CreateRoleRequest,
	DatatableParams,
	PaginatedApiResponse,
	PermissionGroupResponse,
	RoleResponse,
	UpdateRoleRequest,
} from "@/types";

export const roleService = {
	list: async (
		params: DatatableParams,
	): Promise<PaginatedApiResponse<RoleResponse>> => {
		const response = await api.get<PaginatedApiResponse<RoleResponse>>(
			"/roles",
			{
				params: {
					page: params.page,
					per_page: params.perPage,
					sort: params.sort,
					// The coverage meter draws one segment per permission, so it
					// needs the actual grants, not just the count.
					include: "permissions",
					...Object.fromEntries(
						Object.entries(params.filters || {})
							.filter(([, value]) => value)
							.map(([key, value]) => [`filter[${key}]`, value]),
					),
				},
			},
		);

		return response.data;
	},
	/**
	 * The picker list, not the Roles screen.
	 *
	 * A separate endpoint because `/roles` is gated on `roles.view`, which an
	 * owner who may still add staff no longer holds — and because `list()`
	 * asks for `include=permissions` to draw the coverage meter, which a
	 * picker has no use for. Unpaginated, so no role can drop off a page.
	 */
	options: async (): Promise<ApiResponse<RoleResponse[]>> => {
		const response =
			await api.get<ApiResponse<RoleResponse[]>>("/roles/dropdown");

		return response.data;
	},
	show: async (id: number): Promise<ApiResponse<RoleResponse>> => {
		const response = await api.get<ApiResponse<RoleResponse>>(`/role/${id}`);

		return response.data;
	},
	create: async (
		data: CreateRoleRequest,
	): Promise<ApiResponse<RoleResponse>> => {
		const response = await api.post<ApiResponse<RoleResponse>>("/role", data);

		return response.data;
	},
	update: async (
		id: number,
		data: UpdateRoleRequest,
	): Promise<ApiResponse<RoleResponse>> => {
		const response = await api.patch<ApiResponse<RoleResponse>>(
			`/role/${id}`,
			data,
		);

		return response.data;
	},
	/** The whole catalogue, grouped by module, for the role editor's grid. */
	permissions: async (): Promise<ApiResponse<PermissionGroupResponse[]>> => {
		const response =
			await api.get<ApiResponse<PermissionGroupResponse[]>>("/permissions");

		return response.data;
	},
};
