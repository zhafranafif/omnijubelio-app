import { Suspense } from "react";
import { LoginForm } from "@/features/auth/LoginForm";

type LoginPageProps = {
  searchParams: Promise<{ registered?: string }>;
};

async function RegistrationNotice({ searchParams }: LoginPageProps) {
  const { registered } = await searchParams;
  if (registered !== "1") return null;

  return (
    <p className="mb-4 rounded-md border border-primary/20 bg-primary/10 px-3 py-2 text-sm text-primary" role="status">
      Account created successfully. Please sign in.
    </p>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm
          registeredNotice={
            <Suspense fallback={null}>
              <RegistrationNotice searchParams={searchParams} />
            </Suspense>
          }
        />
      </div>
    </div>
  );
}