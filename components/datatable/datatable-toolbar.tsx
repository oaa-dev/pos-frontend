import { SearchField } from "@/types";
import { Field } from "../ui/field";
import { Label } from "../ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { ListFilterIcon, Menu, Search } from "lucide-react";
import { Input } from "../ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "../ui/input-group";

interface DatatableToolbarProps {
	searchFields: SearchField[];
	setFilter: (filter: Record<string, any>) => void;
	filter: Record<string, any>;
	setPerPage: (perPage: number) => void;
	setFilterValues: (filterValues: Record<string, any>) => void;
	filterValues: Record<string, any>;
}

export default function DatatableToolbar({
	searchFields,
	setFilter,
	filter,
	setPerPage,
	setFilterValues,
	filterValues,
}: DatatableToolbarProps) {
	return (
		<div className="flex items-center justify-between py-4">
			<div className="flex items-center gap-2">
				<Field className="flex flex-row gap-2">
					<Label className="">Show</Label>
					<Select
						defaultValue="5"
						onValueChange={(value) => setPerPage(Number(value))}
					>
						<SelectTrigger className="">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="5">5</SelectItem>
							<SelectItem value="10">10</SelectItem>
							<SelectItem value="20">20</SelectItem>
						</SelectContent>
					</Select>
				</Field>

				<Popover>
					<PopoverTrigger
						render={
							<Button variant="outline">
								<ListFilterIcon /> Filter
							</Button>
						}
					/>
					<PopoverContent className="w-80">
						<div className="grid gap-4">
							<div className="space-y-2">
								<h4 className="leading-none font-medium">Filter / Search</h4>
								<p className="text-sm text-muted-foreground">
									Use the search box to filter the results
								</p>
							</div>
							<div className="grid gap-2">
								{searchFields.map((field) => {
									if (field.type === "text") {
										return (
											<div
												key={field.id}
												className="grid grid-cols-3 items-center gap-4"
											>
												<Label htmlFor={field.id}>{field.name}</Label>
												<Input
													id={field.id}
													placeholder={field.placeholder}
													className="col-span-2 h-8"
													onChange={(e) =>
														setFilterValues({
															...filterValues,
															[field.id]: e.target.value,
														})
													}
													value={filterValues[field.id] || ""}
												/>
											</div>
										);
									}
									if (field.type === "select") {
										return (
											<div
												key={field.id}
												className="grid grid-cols-3 items-center gap-4"
											>
												<Label htmlFor={field.id}>{field.name}</Label>
												<Select
													id={field.id}
													onValueChange={(value) =>
														setFilterValues({
															...filterValues,
															[field.id]: value,
														})
													}
													defaultValue={filterValues[field.id] || ""}
												>
													{/* base-ui's Select.Root renders no element, so
													    className belongs on the trigger. */}
													<SelectTrigger className="col-span-2 h-8">
														<SelectValue placeholder={field.placeholder} />
													</SelectTrigger>
													<SelectContent>
														{field.options?.map((option) => (
															<SelectItem
																key={option.value}
																value={option.value}
															>
																{option.label}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</div>
										);
									}

									if (field.type === "date-range") {
										return (
											<div
												key={field.id}
												className="border p-3 rounded flex flex-col gap-2"
											>
												<Label htmlFor={field.id + "-from"}>{field.name}</Label>
												<div className="grid grid-cols-3 items-center gap-4">
													<Label htmlFor={field.id + "-from"}>From</Label>
													<Input
														id={field.id + "-from"}
														type="date"
														value={filterValues[field.id + "_from"] ?? ""}
														onChange={(e) =>
															setFilterValues({
																...filterValues,
																[field.id + "_from"]: e.target.value,
															})
														}
														className="col-span-2 h-8"
													/>
													<Label htmlFor={field.id + "-to"}>To</Label>
													<Input
														id={field.id + "-to"}
														type="date"
														value={filterValues[field.id + "_to"] ?? ""}
														onChange={(e) =>
															setFilterValues({
																...filterValues,
																[field.id + "_to"]: e.target.value,
															})
														}
														className="col-span-2 h-8"
													/>
												</div>
											</div>
										);
									}

									if (field.type === "number") {
										return (
											<div
												key={field.id}
												className="grid grid-cols-3 items-center gap-4"
											>
												<Label htmlFor={field.id}>{field.name}</Label>
												<Input
													id={field.id}
													type="number"
													onChange={(e) =>
														setFilterValues({
															...filterValues,
															[field.id]: e.target.value,
														})
													}
													defaultValue={filterValues[field.id] || ""}
													className="col-span-2 h-8"
												/>
											</div>
										);
									}

									if (field.type === "checkbox") {
										return (
											<div
												key={field.id}
												className="grid grid-cols-3 items-center gap-4"
											>
												<Label htmlFor={field.id}>{field.name}</Label>
												<Input
													id={field.id}
													type="checkbox"
													onChange={(e) =>
														setFilterValues({
															...filterValues,
															[field.id]: e.target.checked,
														})
													}
													defaultChecked={filterValues[field.id] || false}
													className="col-span-2 h-8"
												/>
											</div>
										);
									}

									if (field.type === "radio") {
										return (
											<div
												key={field.id}
												className="grid grid-cols-3 items-center gap-4"
											>
												<Label htmlFor={field.id}>{field.name}</Label>
												<div className="col-span-2 flex gap-2">
													{field.options?.map((option) => (
														<label
															key={option.value}
															className="flex items-center gap-1"
														>
															<input
																type="radio"
																name={field.id}
																value={option.value}
																onChange={(e) =>
																	setFilterValues({
																		...filterValues,
																		[field.id]: e.target.value,
																	})
																}
																checked={
																	filterValues[field.id] === option.value
																}
															/>
															{option.label}
														</label>
													))}
												</div>
											</div>
										);
									}
								})}

								<div className="flex justify-end gap-2">
									<Button
										variant="outline"
										onClick={() => {
											setFilterValues({});
											setFilter({});
										}}
									>
										Clear Filters
									</Button>
									<Button
										onClick={() => {
											setFilter(filterValues);

											const popover = document.querySelector(
												'[data-slot="popover"]',
											);
											if (popover) {
												(popover as any).close();
											}
										}}
									>
										Apply Filters
									</Button>
								</div>
							</div>
						</div>
					</PopoverContent>
				</Popover>
			</div>
			<div>
				<Field>
					<InputGroup>
						<InputGroupInput
							placeholder="Search..."
							onKeyUp={(e) => {
								if (e.key === "Enter") {
									setFilter({ ...filter, q: e.currentTarget.value });
								}
							}}
						/>
						<InputGroupAddon>
							<Search />
						</InputGroupAddon>
					</InputGroup>
				</Field>
			</div>
		</div>
	);
}
