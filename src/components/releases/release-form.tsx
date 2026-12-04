"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { AdminSelectField } from "@/components/admin/admin-select-field";
import { FormFooterActions } from "@/components/admin/form-footer-actions";
import {
  formFullWidthClassName,
  formSurfaceClassName,
} from "@/components/admin/form-styles";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createMonthlyRelease,
  updateMonthlyRelease,
} from "@/lib/releases/actions";
import type { MonthlyReleaseListItem } from "@/lib/releases/queries";
import {
  monthlyReleaseFormSchema,
  type MonthlyReleaseFormInput,
} from "@/lib/releases/schemas";
import { cn } from "@/lib/utils";

interface ReleaseFormProps {
  release?: MonthlyReleaseListItem;
  courses: Array<{ id: string; name: string }>;
  backHref?: string;
}

function toLocalInputValue(iso: string) {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ReleaseForm({
  release,
  courses,
  backHref = "/admin/lancamentos",
}: ReleaseFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<MonthlyReleaseFormInput>({
    resolver: zodResolver(monthlyReleaseFormSchema),
    defaultValues: {
      course_id: release?.course_id ?? "",
      title: release?.title ?? "",
      description: release?.description ?? "",
      syllabus: release?.syllabus ?? "",
      professor: release?.professor ?? "",
      live_at: release ? toLocalInputValue(release.live_at) : "",
      timezone: release?.timezone ?? "America/Sao_Paulo",
      live_url: release?.live_url ?? "",
      status: release?.status ?? "planned",
      recording_url: release?.recording_url ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = release
        ? await updateMonthlyRelease(release.id, values)
        : await createMonthlyRelease(values);

      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }

      router.push(result.id ? `/admin/lancamentos/${result.id}` : "/admin/lancamentos");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className={formSurfaceClassName}>
      {form.formState.errors.root ? (
        <Alert variant="destructive" className={formFullWidthClassName}>
          <AlertDescription>
            {form.formState.errors.root.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label>Curso</Label>
        <AdminSelectField
          value={form.watch("course_id")}
          onValueChange={(value) =>
            form.setValue("course_id", value, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          emptyLabel="Selecione"
          options={courses.map((course) => ({
            value: course.id,
            label: course.name,
          }))}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Tema / título</Label>
        <Input {...form.register("title")} />
      </div>
      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Descrição</Label>
        <Textarea rows={3} {...form.register("description")} />
      </div>
      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Conteúdo programático</Label>
        <Textarea rows={4} {...form.register("syllabus")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Professor</Label>
        <Input {...form.register("professor")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Status</Label>
        <AdminSelectField
          value={form.watch("status")}
          onValueChange={(value) =>
            form.setValue("status", value as MonthlyReleaseFormInput["status"], {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          options={[
            { value: "planned", label: "Planejado" },
            { value: "announced", label: "Anunciado" },
            { value: "live_scheduled", label: "Live agendada" },
            { value: "live_completed", label: "Live realizada" },
            { value: "recording_pending", label: "Gravação pendente" },
            { value: "published", label: "Publicado" },
            { value: "canceled", label: "Cancelado" },
          ]}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Data e horário da live</Label>
        <Input type="datetime-local" {...form.register("live_at")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Fuso horário</Label>
        <Input {...form.register("timezone")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Link da transmissão</Label>
        <Input {...form.register("live_url")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>URL da gravação</Label>
        <Input {...form.register("recording_url")} />
      </div>
      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending}>
          {pending
            ? "Salvando..."
            : release
              ? "Salvar lançamento"
              : "Criar lançamento"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
