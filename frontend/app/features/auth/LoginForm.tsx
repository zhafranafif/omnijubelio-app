'use client'
import { cn } from "cn"
import { useActionState } from "react"
import type { ReactNode } from "react"
import { login } from "./action"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function LoginForm({
  className,
  registeredNotice,
  ...props
}: React.ComponentProps<"div"> & { registeredNotice?: ReactNode }) {
  const [state, formAction, pending] = useActionState(login, undefined)

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Sign in to Jubelio Omnichannel</CardTitle>
          <CardDescription className="text-md font-medium text-muted-foreground">
            Enter your workspace credentials to access product catalogs and inventory adjustments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {registeredNotice}
          <form action={formAction}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="#"
                    className="ml-auto inline-block text-sm font-medium underline-offset-4 text-primary hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input id="password" name="password" type="password" required minLength={6} maxLength={20} />
                {state?.error && (
                  <p className="text-sm text-destructive" role="alert">{state.error}</p>
                )}
              </Field>
              <Field>
                <Button type="submit" className="mb-2" disabled={pending}>
                  {pending ? "Signing in..." : "Login"}
                </Button>
                <FieldDescription className="text-primary text-center font-medium">
                  Don&apos;t have an account? <a href="/register">Sign up</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}