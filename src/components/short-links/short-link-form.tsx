"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { ToggleCard } from "@/components/admin/form/form-controls";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import { slugify } from "@/lib/records/shared-client";
import { createShortLink, updateShortLink } from "@/lib/short-links/actions";
import type { ShortLink } from "@/lib/short-links/queries";
import {
  shortLinkFormSchema,
  type ShortLinkFormInput,
} from "@/lib/short-links/schemas";

const LIST_HREF = "/admin/links";

interface ShortLinkFormProps {
  link?: ShortLink;
  baseUrl: string;
}

export function ShortLinkForm({ link, baseUrl }: ShortLinkFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<ShortLinkFormInput>({
    resolver: zodResolver(shortLinkFormSchema),
    defaultValues: {
      title: link?.title ?? "",
      slug: link?.slug ?? "",
      destination_url: link?.destination_url ?? "",
      is_active: link?.is_active ?? true,
    },
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const isActive = useWatch({ control: form.control, name: "is_active" });
  const slug = useWatch({ control: form.control, name: "slug" });
  const isEdit = Boolean(link);

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = link
        ? await updateShortLink(link.id, values)
        : await createShortLink(values);

      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }

      router.push(LIST_HREF);
      router.refresh();
    });
  });

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={LIST_HREF}
      submitLabel={isEdit ? "Salvar alterações" : "Criar link"}
      pending={pending}
      isDirty={isDirty}
      isEdit={isEdit}
      rootError={errors.root?.message}
      createHint="Preencha os dados do link"
    >
      <FormSection
        icon={Link2}
        title="Dados do link"
        description="O link curto redireciona para o destino e conta cada clique."
      >
        <Field id="title" label="Nome" hint="Só aparece no painel." error={errors.title?.message} span={3}>
          <Input
            placeholder="Instagram – página de vendas"
            {...register("title", {
              onBlur: (event) => {
                if (!form.getValues("slug")) {
                  form.setValue("slug", slugify(event.target.value), { shouldDirty: true });
                }
              },
            })}
          />
        </Field>
        <Field
          id="slug"
          label="Slug"
          hint={`${baseUrl}/${slug || "seu-slug"}`}
          error={errors.slug?.message}
          span={3}
        >
          <Input placeholder="insta-vendas" {...register("slug")} />
        </Field>
        <Field id="destination_url" label="URL de destino" error={errors.destination_url?.message}>
          <Input
            type="url"
            placeholder="https://escarlletalves.com/formacao-pro?utm_source=instagram"
            {...register("destination_url")}
          />
        </Field>
      </FormSection>

      <FormSection
        icon={Eye}
        title="Disponibilidade"
        description="Links inativos respondem com “não encontrado”."
      >
        <ToggleCard
          icon={Eye}
          title="Link ativo"
          description="Desmarque para pausar o redirecionamento sem apagar o link."
          checked={isActive}
          onCheckedChange={(checked) =>
            form.setValue("is_active", checked, { shouldDirty: true })
          }
        />
      </FormSection>
    </FormShell>
  );
}
