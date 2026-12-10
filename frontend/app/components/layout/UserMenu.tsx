import { getCurrentUser } from "@/lib/dal";
import { logout } from "@/features/auth/action";
import { LogOut } from "lucide-react";

export default async function UserMenu() {
  const user = await getCurrentUser()
  const nameParts = user?.name.trim().split(/\s+/).filter(Boolean) ?? [];
  const initials = nameParts.length > 1
    ? `${Array.from(nameParts[0])[0]}${Array.from(nameParts[nameParts.length - 1])[0]}`.toUpperCase()
    : Array.from(nameParts[0] ?? "").slice(0, 2).join("").toUpperCase() || "?";

  return (
    <div className="mt-auto flex items-center gap-3 border-t border-sidebar-border px-2 pt-4">
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-avatar text-[12px] font-semibold text-avatar-foreground">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-sidebar-foreground">{user?.name}</p>
        <p className="truncate text-[11px] text-sidebar-muted">{user?.email}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          aria-label="Log out"
          title="Log out"
          className="grid size-9 place-items-center rounded-lg text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring"
        >
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
}
