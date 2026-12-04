"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  adminNavGroups,
  adminNavHome,
  findNavGroupIdForPath,
  isNavItemActive,
  type AdminNavGroup,
  type AdminNavItem,
} from "@/config/navigation";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  allowedHrefs: string[];
  collapsed?: boolean;
}

function NavLink({
  item,
  active,
  collapsed,
  nested = false,
}: {
  item: AdminNavItem;
  active: boolean;
  collapsed: boolean;
  nested?: boolean;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : item.description}
      aria-label={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center rounded-2xl text-[0.9375rem] transition-colors duration-200",
        collapsed
          ? "justify-center px-0 py-3"
          : nested
            ? "gap-3 py-2.5 pr-3.5 pl-3"
            : "gap-3 px-3.5 py-3",
        active
          ? "bg-primary font-semibold text-primary-foreground shadow-nav-active"
          : "font-normal text-muted-foreground hover:bg-surface-hover hover:text-foreground",
      )}
    >
      <Icon
        className="shrink-0"
        size={nested && !collapsed ? ICON_SIZE.md : ICON_SIZE.lg}
        strokeWidth={ICON_STROKE}
        absoluteStrokeWidth
      />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </Link>
  );
}

function NavGroup({
  group,
  items,
  open,
  onToggle,
  pathname,
}: {
  group: AdminNavGroup;
  items: AdminNavItem[];
  open: boolean;
  onToggle: () => void;
  pathname: string;
}) {
  const GroupIcon = group.icon;
  const panelId = `nav-group-${group.id}`;
  const hasActiveChild = items.some((item) =>
    isNavItemActive(pathname, item.href),
  );

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        id={`${panelId}-trigger`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        title={group.description}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[0.8125rem] font-semibold tracking-wide uppercase transition-colors duration-200",
          hasActiveChild
            ? "text-foreground"
            : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
        )}
      >
        <GroupIcon
          className="shrink-0"
          size={ICON_SIZE.sm}
          strokeWidth={ICON_STROKE}
          absoluteStrokeWidth
        />
        <span className="min-w-0 flex-1 truncate normal-case tracking-normal">
          {group.label}
        </span>
        <ChevronDown
          className={cn(
            "shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
          size={ICON_SIZE.sm}
          strokeWidth={ICON_STROKE}
          absoluteStrokeWidth
          aria-hidden
        />
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={`${panelId}-trigger`}
        hidden={!open}
        className={cn("flex flex-col gap-1 pl-2", !open && "hidden")}
      >
        {items.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            active={isNavItemActive(pathname, item.href)}
            collapsed={false}
            nested
          />
        ))}
      </div>
    </div>
  );
}

export function SidebarNav({
  allowedHrefs,
  collapsed = false,
}: SidebarNavProps) {
  const pathname = usePathname();
  const allowed = useMemo(() => new Set(allowedHrefs), [allowedHrefs]);

  const visibleGroups = useMemo(
    () =>
      adminNavGroups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => allowed.has(item.href)),
        }))
        .filter((group) => group.items.length > 0),
    [allowed],
  );

  const showHome = allowed.has(adminNavHome.href);
  const activeGroupId = findNavGroupIdForPath(pathname);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const group of adminNavGroups) {
      initial[group.id] = group.id === activeGroupId;
    }
    // Mesa padrão aberta quando nenhum filho está ativo (ex.: dashboard).
    if (!activeGroupId) {
      initial.gerenciamento = true;
    }
    return initial;
  });

  useEffect(() => {
    if (!activeGroupId) return;
    setOpenGroups((prev) =>
      prev[activeGroupId] ? prev : { ...prev, [activeGroupId]: true },
    );
  }, [activeGroupId]);

  function toggleGroup(id: string) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  // Rail colapsado: só ícones dos destinos (sem labels de mesa).
  if (collapsed) {
    const flatItems = [
      ...(showHome ? [adminNavHome] : []),
      ...visibleGroups.flatMap((group) => group.items),
    ];

    return (
      <nav className="flex flex-col gap-1.5" aria-label="Navegação administrativa">
        {flatItems.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            active={isNavItemActive(pathname, item.href)}
            collapsed
          />
        ))}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-4" aria-label="Navegação administrativa">
      {showHome ? (
        <div className="flex flex-col gap-1">
          <p className="px-3.5 text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Início
          </p>
          <NavLink
            item={adminNavHome}
            active={isNavItemActive(pathname, adminNavHome.href)}
            collapsed={false}
          />
        </div>
      ) : null}

      {visibleGroups.map((group) => (
        <NavGroup
          key={group.id}
          group={group}
          items={[...group.items]}
          open={Boolean(openGroups[group.id])}
          onToggle={() => toggleGroup(group.id)}
          pathname={pathname}
        />
      ))}
    </nav>
  );
}
