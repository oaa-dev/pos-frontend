"use client";

import { Field, FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	useGetBarangays,
	useGetCities,
	useGetProvinces,
	useGetRegions,
} from "@/hooks/use-address";

export type AddressValue = {
	region_id: number | null;
	province_id: number | null;
	city_id: number | null;
	barangay_id: number | null;
	address_line: string;
	postal_code: string;
};

export const EMPTY_ADDRESS: AddressValue = {
	region_id: null,
	province_id: null,
	city_id: null,
	barangay_id: null,
	address_line: "",
	postal_code: "",
};

/** True once the API's three required PSGC fields are all chosen. */
export function isAddressComplete(value: AddressValue): boolean {
	return !!value.region_id && !!value.city_id && !!value.barangay_id;
}

/** True when the operator has entered nothing at all — send no address. */
export function isAddressEmpty(value: AddressValue): boolean {
	return (
		!value.region_id &&
		!value.province_id &&
		!value.city_id &&
		!value.barangay_id &&
		!value.address_line.trim() &&
		!value.postal_code.trim()
	);
}

type Props = {
	value: AddressValue;
	onChange: (value: AddressValue) => void;
	error?: string;
};

/**
 * The PSGC cascade: region → province → city → barangay.
 *
 * Province is genuinely optional. NCR has no provinces, which is why
 * `cities.province_id` and `addresses.province_id` are both nullable — cities
 * there hang off the region directly. Requiring a province would make Metro
 * Manila unaddressable.
 *
 * Each level clears its descendants on change, so a stale barangay from a
 * previous city can never be submitted.
 */
export default function AddressFields({ value, onChange, error }: Props) {
	const { data: regions } = useGetRegions();
	const { data: provinces } = useGetProvinces(value.region_id ?? undefined);
	const { data: cities } = useGetCities(
		value.province_id ?? undefined,
		value.region_id ?? undefined,
	);
	const { data: barangays } = useGetBarangays(value.city_id ?? undefined);

	const set = (patch: Partial<AddressValue>) => onChange({ ...value, ...patch });

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-2">
				<Field>
					<Label htmlFor="region_id">Region</Label>
					<Select
						value={value.region_id ? String(value.region_id) : ""}
						onValueChange={(next) =>
							set({
								region_id: next ? Number(next) : null,
								province_id: null,
								city_id: null,
								barangay_id: null,
							})
						}
					>
						<SelectTrigger id="region_id">
							<SelectValue placeholder="Select a region" />
						</SelectTrigger>
						<SelectContent>
							{regions?.data.map((region) => (
								<SelectItem key={region.id} value={String(region.id)}>
									{region.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>

				<Field>
					<Label htmlFor="province_id">
						Province{" "}
						<span className="text-muted-foreground text-xs">
							(none in NCR)
						</span>
					</Label>
					<Select
						value={value.province_id ? String(value.province_id) : ""}
						onValueChange={(next) =>
							set({
								province_id: next ? Number(next) : null,
								city_id: null,
								barangay_id: null,
							})
						}
						disabled={!value.region_id}
					>
						<SelectTrigger id="province_id">
							<SelectValue
								placeholder={
									value.region_id ? "Select a province" : "Select a region first"
								}
							/>
						</SelectTrigger>
						<SelectContent>
							{provinces?.data.map((province) => (
								<SelectItem key={province.id} value={String(province.id)}>
									{province.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>

				<Field>
					<Label htmlFor="city_id">City or municipality</Label>
					<Select
						value={value.city_id ? String(value.city_id) : ""}
						onValueChange={(next) =>
							set({
								city_id: next ? Number(next) : null,
								barangay_id: null,
							})
						}
						disabled={!value.region_id}
					>
						<SelectTrigger id="city_id">
							<SelectValue
								placeholder={
									value.region_id ? "Select a city" : "Select a region first"
								}
							/>
						</SelectTrigger>
						<SelectContent>
							{cities?.data.map((city) => (
								<SelectItem key={city.id} value={String(city.id)}>
									{city.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>

				<Field>
					<Label htmlFor="barangay_id">Barangay</Label>
					<Select
						value={value.barangay_id ? String(value.barangay_id) : ""}
						onValueChange={(next) =>
							set({ barangay_id: next ? Number(next) : null })
						}
						disabled={!value.city_id}
					>
						<SelectTrigger id="barangay_id">
							<SelectValue
								placeholder={
									value.city_id ? "Select a barangay" : "Select a city first"
								}
							/>
						</SelectTrigger>
						<SelectContent>
							{barangays?.data.map((barangay) => (
								<SelectItem key={barangay.id} value={String(barangay.id)}>
									{barangay.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field>
					<Label htmlFor="address_line">Street / house no.</Label>
					<Input
						id="address_line"
						placeholder="e.g. 12 Rizal St"
						value={value.address_line}
						onChange={(event) => set({ address_line: event.target.value })}
					/>
				</Field>
				<Field>
					<Label htmlFor="postal_code">Postal code</Label>
					<Input
						id="postal_code"
						placeholder="1000"
						value={value.postal_code}
						onChange={(event) => set({ postal_code: event.target.value })}
					/>
				</Field>
			</div>

			{error ? <FieldError errors={[{ message: error }]} /> : null}
		</div>
	);
}
