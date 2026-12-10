"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Package } from "lucide-react";

const navItems = [
  { href: "/products", label: "Products", icon: Package },
  { href: "/adjustments", label: "Adjustments", icon: ClipboardList },
];

export default function SidebarNav({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation">
      <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-sidebar-section">
        Workspace
      </p>
      <div className="space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-11 items-center gap-3 rounded-lg px-3 text-[14px] transition-colors duration-120 ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <item.icon className="size-[18px]" />
              <span className="flex-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
