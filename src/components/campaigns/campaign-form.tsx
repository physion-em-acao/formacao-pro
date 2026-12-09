"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileCode, Megaphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createLocalCampaign } from "@/lib/campaigns/actions";
import {
  campaignFormSchema,
  type CampaignFormInput,
} from "@/lib/campaigns/schemas";

interface CampaignFormProps {
  backHref?: string;
}

export function CampaignForm({
  backHref = "/admin/campanhas",
}: CampaignFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<CampaignFormInput>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      name: "",
      subject: "",
      html_body: "",
      audience_tag: "",
      release_communication_id: "",
    },
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await createLocalCampaign(values);
      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }
      router.push(result.id ? `/admin/campanhas/${result.id}` : "/admin/campanhas");
      router.refresh();
    });
  });

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel="Criar campanha local"
      pending={pending}
      isDirty={isDirty}
      isEdit={false}
      rootError={errors.root?.message}
      createHint="Preencha os dados da campanha"
    >
      <FormSection
        icon={Megaphone}
        title="Identificação"
        description="Nome interno, assunto e público da campanha."
      >
        <Field id="name" label="Nome interno" error={errors.name?.message} span={3}>
          <Input id="name" {...register("name")} />
        </Field>
        <Field id="subject" label="Assunto" error={errors.subject?.message} span={3}>
          <Input id="subject" {...register("subject")} />
        </Field>
        <Field
          id="audience_tag"
          label="Tag de audiência (opcional)"
          error={errors.audience_tag?.message}
        >
          <Input id="audience_tag" {...register("audience_tag")} />
        </Field>
      </FormSection>

      <FormSection
        icon={FileCode}
        title="Conteúdo"
        description="Corpo do e-mail em HTML."
      >
        <Field id="html_body" label="Corpo HTML" error={errors.html_body?.message}>
          <Textarea id="html_body" rows={12} {...register("html_body")} />
        </Field>
      </FormSection>
    </FormShell>
  );
}
