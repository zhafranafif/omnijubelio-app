'use client'
import { useActionState } from "react";
import { register } from "./action";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, undefined);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">Create your account</CardTitle>
        <CardDescription>Register to access the Jubelio Omnichannel workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input id="name" name="name" required minLength={1} maxLength={50} pattern="\S(?:.*\S)?"/>
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" name="password" type="password" required minLength={6} maxLength={20} />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
              <Input id="confirmPassword" name="confirmPassword" type="password" required minLength={6} maxLength={20} />
            </Field>
            <Field>
              {state?.error && (
                <p className="text-sm text-destructive" role="alert">{state.error}</p>
              )}
              <Button type="submit" disabled={pending}>
                {pending ? "Creating account..." : "Create account"}
              </Button>
              <FieldDescription className="text-center">
                Already have an account? <a href="/login" className="text-primary underline-offset-4 hover:underline">Sign in</a>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
