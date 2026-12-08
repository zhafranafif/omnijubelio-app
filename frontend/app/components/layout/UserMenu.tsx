import { ChevronDown } from "lucide-react";

export default function UserMenu() {
  return (
    <div className="mt-auto flex items-center gap-3 border-t border-sidebar-border px-2 pt-4">
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-avatar text-[12px] font-semibold text-avatar-foreground">
        AR
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-sidebar-foreground">Alya Rahma</p>
        <p className="truncate text-[11px] text-sidebar-muted">Workspace admin</p>
      </div>
      <ChevronDown className="size-4 text-sidebar-muted" />
    </div>
  );
}
