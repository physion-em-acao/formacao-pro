"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { adminNavItems } from "@/config/navigation";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  allowedHrefs: string[];
  collapsed?: boolean;
}

export function SidebarNav({
  allowedHrefs,
  collapsed = false,
}: SidebarNavProps) {
  const pathname = usePathname();
  const items = adminNavItems.filter((item) => allowedHrefs.includes(item.href));

  return (
    <nav className="flex flex-col gap-2" aria-label="Navegação administrativa">
      {items.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            title={collapsed ? item.label : undefined}
            aria-label={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center rounded-2xl text-[0.9375rem] transition-colors duration-200",
              collapsed ? "justify-center px-0 py-3" : "gap-3 px-3.5 py-3",
              active
                ? "bg-primary font-semibold text-white shadow-[0_6px_18px_rgba(201,154,32,0.32)]"
                : "font-normal text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            )}
          >
            <Icon
              className="shrink-0"
              size={ICON_SIZE.lg}
              strokeWidth={ICON_STROKE}
              absoluteStrokeWidth
            />
            {!collapsed ? <span className="truncate">{item.label}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
