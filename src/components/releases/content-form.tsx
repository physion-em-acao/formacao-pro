"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AdminSelectField } from "@/components/admin/admin-select-field";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createReleaseContent } from "@/lib/releases/actions";
import {
  CONTENT_TYPE_LABELS,
  releaseContentFormSchema,
  type ReleaseContentFormInput,
} from "@/lib/releases/schemas";

interface ContentCreateFormProps {
  releases: Array<{ id: string; title: string }>;
  backHref?: string;
}

const CONTENT_TYPE_OPTIONS = Object.entries(CONTENT_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
);

export function ContentCreateForm({
  releases,
  backHref = "/admin/conteudos",
}: ContentCreateFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<ReleaseContentFormInput>({
    resolver: zodResolver(releaseContentFormSchema),
    defaultValues: {
      monthly_release_id: "",
      title: "",
      description: "",
      content_type: "link",
      content_url: "",
      sort_order: 0,
    },
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const releaseId = useWatch({ control: form.control, name: "monthly_release_id" });
  const contentType = useWatch({ control: form.control, name: "content_type" });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await createReleaseContent(values);
      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }
      router.push("/admin/conteudos");
      router.refresh();
    });
  });

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel="Criar conteúdo"
      pending={pending}
      isDirty={isDirty}
      isEdit={false}
      rootError={errors.root?.message}
      createHint="Preencha os dados do conteúdo"
      submitDisabled={releases.length === 0}
    >
      <FormSection
        icon={FileText}
        title="Dados do conteúdo"
        description="Lançamento ao qual o conteúdo pertence e como ele aparece."
      >
        <Field
          id="monthly_release_id"
          label="Lançamento"
          error={errors.monthly_release_id?.message}
        >
          <AdminSelectField
            id="monthly_release_id"
            value={releaseId}
            onValueChange={(value) =>
              form.setValue("monthly_release_id", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            emptyLabel="Selecione"
            options={releases.map((release) => ({
              value: release.id,
              label: release.title,
            }))}
          />
        </Field>
        <Field id="title" label="Título" error={errors.title?.message} span={4}>
          <Input id="title" {...register("title")} />
        </Field>
        <Field
          id="sort_order"
          label="Ordem"
          hint="Posição na lista de conteúdos."
          error={errors.sort_order?.message}
          span={2}
        >
          <Input
            id="sort_order"
            type="number"
            {...register("sort_order", { valueAsNumber: true })}
          />
        </Field>
        <Field id="description" label="Descrição">
          <Textarea id="description" rows={3} {...register("description")} />
        </Field>
      </FormSection>

      <FormSection
        icon={Link2}
        title="Acesso"
        description="Tipo do material e endereço onde ele está disponível."
      >
        <Field
          id="content_type"
          label="Tipo"
          error={errors.content_type?.message}
          span={2}
        >
          <AdminSelectField
            id="content_type"
            value={contentType}
            onValueChange={(value) =>
              form.setValue(
                "content_type",
                value as ReleaseContentFormInput["content_type"],
                { shouldDirty: true, shouldValidate: true },
              )
            }
            options={CONTENT_TYPE_OPTIONS}
          />
        </Field>
        <Field id="content_url" label="URL" error={errors.content_url?.message} span={4}>
          <Input id="content_url" {...register("content_url")} />
        </Field>
      </FormSection>
    </FormShell>
  );
}
