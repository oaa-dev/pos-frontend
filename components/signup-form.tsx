import { cn } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { UseFormReturn } from "react-hook-form";
import type { SignupFormData } from "@/schemas";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

// Same shape as LoginForm: `React.ComponentProps<"div">` declares its own
// `onSubmit`, so the intersection would demand a handler that is both a form
// callback and a DOM submit listener. Drop the DOM one.
type SignupFormProps = {
	onSubmit: (data: SignupFormData) => void;
	form: UseFormReturn<SignupFormData>;
} & Omit<React.ComponentProps<"div">, "onSubmit">;

export function SignupForm({
	onSubmit,
	form,
	className,
	...props
}: SignupFormProps) {
	return (
		<div className={cn("flex flex-col gap-6", className)} {...props}>
			<Card>
				<CardHeader>
					<CardTitle>Open your store</CardTitle>
					<CardDescription>
						Create an account and start selling. You will be the owner.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={form.handleSubmit(onSubmit)}>
						<FieldGroup>
							<Field>
								<FieldLabel htmlFor="store_name">Store name</FieldLabel>
								<Input
									id="store_name"
									placeholder="Aling Nena Sari-Sari Store"
									{...form.register("store_name")}
								/>
								<FieldDescription>
									Optional — we will name it after you if you leave this blank.
								</FieldDescription>
								<FieldError errors={[form.formState.errors.store_name]} />
							</Field>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<Field>
									<FieldLabel htmlFor="firstname">First name</FieldLabel>
									<Input
										id="firstname"
										{...form.register("firstname")}
										required
									/>
									<FieldError errors={[form.formState.errors.firstname]} />
								</Field>
								<Field>
									<FieldLabel htmlFor="lastname">Last name</FieldLabel>
									<Input id="lastname" {...form.register("lastname")} required />
									<FieldError errors={[form.formState.errors.lastname]} />
								</Field>
							</div>

							<Field>
								<FieldLabel htmlFor="email">Email</FieldLabel>
								<Input
									id="email"
									type="email"
									placeholder="m@example.com"
									{...form.register("email")}
									required
								/>
								<FieldError errors={[form.formState.errors.email]} />
							</Field>

							<Field>
								<FieldLabel htmlFor="password">Password</FieldLabel>
								<Input
									id="password"
									type="password"
									{...form.register("password")}
									required
								/>
								<FieldError errors={[form.formState.errors.password]} />
							</Field>

							<Field>
								<FieldLabel htmlFor="password_confirmation">
									Confirm password
								</FieldLabel>
								<Input
									id="password_confirmation"
									type="password"
									{...form.register("password_confirmation")}
									required
								/>
								<FieldError
									errors={[form.formState.errors.password_confirmation]}
								/>
							</Field>

							<Field>
								{/* Anything the API refused that is not a field error lands
								    on `root` — a duplicate email lands on the field. */}
								<FieldError errors={[form.formState.errors.root]} />
								<Button type="submit" disabled={form.formState.isSubmitting}>
									{form.formState.isSubmitting
										? "Opening your store..."
										: "Open store"}
								</Button>
								<FieldDescription className="text-center">
									Already have an account?{" "}
									<Link
										href="/login"
										className="underline underline-offset-4"
									>
										Log in
									</Link>
								</FieldDescription>
							</Field>
						</FieldGroup>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
