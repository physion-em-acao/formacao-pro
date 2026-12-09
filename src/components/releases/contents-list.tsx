import {
  BookOpen,
  File,
  FileText,
  Link2,
  type LucideIcon,
  Video,
} from "lucide-react";

import { type ListEmptyAction, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { ListIconCell } from "@/components/admin/list-icon-cell";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDatePtBr } from "@/lib/records/students/format";
import type {
  ReleaseContentListItem,
  ReleaseContentType,
} from "@/lib/releases/queries";
import { CONTENT_TYPE_LABELS } from "@/lib/releases/schemas";

type EmptyProps = {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
};

const CONTENT_TYPE_ICONS: Record<ReleaseContentType, LucideIcon> = {
  video: Video,
  pdf: FileText,
  material: BookOpen,
  link: Link2,
  other: File,
};

function releaseTitle(content: ReleaseContentListItem): string {
  return content.monthly_release?.title ?? "Sem lançamento";
}

export function ContentsMobileList({
  contents,
  empty,
}: {
  contents: ReleaseContentListItem[];
  empty: EmptyProps;
}) {
  if (contents.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {contents.map((content) => (
        <ListMobileCard
          key={content.id}
          title={content.title}
          subtitle={releaseTitle(content)}
          href={content.content_url}
          actionLabel="Abrir link"
          external
          meta={
            <>
              <Badge variant="secondary">
                {CONTENT_TYPE_LABELS[content.content_type]}
              </Badge>
              <span className="text-xs tabular-nums text-muted-foreground">
                {formatDatePtBr(content.created_at)}
              </span>
            </>
          }
        />
      ))}
    </ListMobileList>
  );
}

export function ContentsTable({
  contents,
  empty,
}: {
  contents: ReleaseContentListItem[];
  empty: EmptyProps;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Conteúdo</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>URL</TableHead>
          <TableHead>Criado em</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {contents.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          contents.map((content) => (
            <TableRow key={content.id}>
              <TableCell>
                <ListIconCell
                  icon={CONTENT_TYPE_ICONS[content.content_type]}
                  title={content.title}
                  subtitle={releaseTitle(content)}
                />
              </TableCell>
              <TableCell>
                <Badge variant="secondary">
                  {CONTENT_TYPE_LABELS[content.content_type]}
                </Badge>
              </TableCell>
              <TableCell className="max-w-xs truncate text-muted-foreground">
                {content.content_url}
              </TableCell>
              <TableCell className="text-sm tabular-nums text-muted-foreground">
                {formatDatePtBr(content.created_at)}
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton
                  href={content.content_url}
                  external
                  label="Abrir link"
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
