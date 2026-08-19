import { cn } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { UseFormReturn } from "react-hook-form";
import type { LoginFormData } from "@/schemas";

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
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";

// `React.ComponentProps<"div">` already declares its own `onSubmit`, so the
// intersection would demand a handler that is both a form callback and a DOM
// submit listener — a type nothing can satisfy. Drop the DOM one.
type LoginFormProps = {
	onSubmit: (data: LoginFormData) => void;
	form: UseFormReturn<LoginFormData>;
} & Omit<React.ComponentProps<"div">, "onSubmit">;

export function LoginForm({
	onSubmit,
	form,
	className,
	...props
}: LoginFormProps) {
	return (
		<div className={cn("flex flex-col gap-6", className)} {...props}>
			<Card>
				<CardHeader>
					<CardTitle>Login to your account</CardTitle>
					<CardDescription>
						Enter your email below to login to your account
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={form.handleSubmit(onSubmit)}>
						<FieldGroup>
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
								<div className="flex items-center">
									<FieldLabel htmlFor="password">Password</FieldLabel>
									<a
										href="#"
										className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
									>
										Forgot your password?
									</a>
								</div>
								<Input
									id="password"
									type="password"
									{...form.register("password")}
									required
								/>
								<FieldError errors={[form.formState.errors.password]} />
							</Field>
							<Field>
								<Button type="submit" disabled={form.formState.isSubmitting}>
									{form.formState.isSubmitting ? "Logging in..." : "Login"}
								</Button>
								<Button variant="outline" type="button" disabled>
									Login with Google
								</Button>
								<FieldDescription className="text-center">
									Don&apos;t have an account?{" "}
									<Link href="/signup" className="underline underline-offset-4">
										Sign up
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
