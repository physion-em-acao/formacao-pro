"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, ListChecks, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AdminSelectField } from "@/components/admin/admin-select-field";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createMonthlyRelease,
  updateMonthlyRelease,
} from "@/lib/releases/actions";
import type { MonthlyReleaseListItem } from "@/lib/releases/queries";
import {
  monthlyReleaseFormSchema,
  RELEASE_STATUS_LABELS,
  type MonthlyReleaseFormInput,
} from "@/lib/releases/schemas";

interface ReleaseFormProps {
  release?: MonthlyReleaseListItem;
  courses: Array<{ id: string; name: string }>;
  backHref?: string;
}

const STATUS_OPTIONS = Object.entries(RELEASE_STATUS_LABELS).map(
  ([value, label]) => ({ value, label }),
);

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
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const courseId = useWatch({ control: form.control, name: "course_id" });
  const status = useWatch({ control: form.control, name: "status" });
  const isEdit = Boolean(release);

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
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel={isEdit ? "Salvar lançamento" : "Criar lançamento"}
      pending={pending}
      isDirty={isDirty}
      isEdit={isEdit}
      rootError={errors.root?.message}
      createHint="Preencha os dados do lançamento"
    >
      <FormSection
        icon={Sparkles}
        title="Lançamento"
        description="Curso, tema e situação atual do lançamento."
      >
        <Field id="course_id" label="Curso" error={errors.course_id?.message} span={3}>
          <AdminSelectField
            id="course_id"
            value={courseId}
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
        </Field>
        <Field id="status" label="Status" error={errors.status?.message} span={3}>
          <AdminSelectField
            id="status"
            value={status}
            onValueChange={(value) =>
              form.setValue("status", value as MonthlyReleaseFormInput["status"], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            options={STATUS_OPTIONS}
          />
        </Field>
        <Field id="title" label="Tema / título" error={errors.title?.message} span={4}>
          <Input id="title" {...register("title")} />
        </Field>
        <Field id="professor" label="Professor" span={2}>
          <Input id="professor" {...register("professor")} />
        </Field>
      </FormSection>

      <FormSection
        icon={ListChecks}
        title="Conteúdo"
        description="Apresentação do tema e o que será abordado."
      >
        <Field id="description" label="Descrição">
          <Textarea id="description" rows={3} {...register("description")} />
        </Field>
        <Field id="syllabus" label="Conteúdo programático">
          <Textarea id="syllabus" rows={4} {...register("syllabus")} />
        </Field>
      </FormSection>

      <FormSection
        icon={CalendarDays}
        title="Live e gravação"
        description="Agenda da transmissão e links de acesso."
      >
        <Field
          id="live_at"
          label="Data e horário da live"
          error={errors.live_at?.message}
          span={3}
        >
          <Input id="live_at" type="datetime-local" {...register("live_at")} />
        </Field>
        <Field id="timezone" label="Fuso horário" error={errors.timezone?.message} span={3}>
          <Input id="timezone" {...register("timezone")} />
        </Field>
        <Field id="live_url" label="Link da transmissão" span={3}>
          <Input id="live_url" {...register("live_url")} />
        </Field>
        <Field id="recording_url" label="URL da gravação" span={3}>
          <Input id="recording_url" {...register("recording_url")} />
        </Field>
      </FormSection>
    </FormShell>
  );
}
