import { Link2 } from "lucide-react";

import { ActiveBadge } from "@/components/admin/active-badge";
import { type ListEmptyConfig, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { ListIconCell } from "@/components/admin/list-icon-cell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ShortLink } from "@/lib/short-links/queries";

import { CopyLinkButton } from "./copy-link-button";

interface ShortLinksListProps {
  links: ShortLink[];
  baseUrl: string;
  empty: ListEmptyConfig;
}

const editHref = (link: ShortLink) => `/admin/links/${link.id}/editar`;

export function ShortLinksMobileList({ links, baseUrl, empty }: ShortLinksListProps) {
  if (links.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {links.map((link) => (
        <div key={link.id} className="space-y-2">
          <ListMobileCard
            title={link.title}
            subtitle={`${baseUrl}/${link.slug}`}
            href={editHref(link)}
            actionLabel="Editar"
            meta={
              <>
                <ActiveBadge active={link.is_active} />
                <span className="text-xs tabular-nums text-muted-foreground">
                  {link.clicks} cliques
                </span>
              </>
            }
          />
          <CopyLinkButton url={`${baseUrl}/${link.slug}`} />
        </div>
      ))}
    </ListMobileList>
  );
}

export function ShortLinksTable({ links, baseUrl, empty }: ShortLinksListProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Link</TableHead>
          <TableHead>Destino</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Cliques</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {links.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          links.map((link) => (
            <TableRow key={link.id}>
              <TableCell>
                <ListIconCell
                  icon={Link2}
                  title={link.title}
                  subtitle={`${baseUrl}/${link.slug}`}
                />
              </TableCell>
              <TableCell className="max-w-72 truncate text-muted-foreground" title={link.destination_url}>
                {link.destination_url}
              </TableCell>
              <TableCell>
                <ActiveBadge active={link.is_active} />
              </TableCell>
              <TableCell className="text-right tabular-nums">{link.clicks}</TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <CopyLinkButton url={`${baseUrl}/${link.slug}`} />
                  <ListDetailButton href={editHref(link)} label="Editar" />
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
