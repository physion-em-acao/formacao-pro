"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, FileCode, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { ToggleCard } from "@/components/admin/form/form-controls";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateTemplate } from "@/lib/campaigns/actions";
import type { MessageTemplate } from "@/lib/campaigns/queries";
import {
  templateFormSchema,
  type TemplateFormInput,
} from "@/lib/campaigns/schemas";
import { renderTemplate } from "@/lib/integrations/mailchimp/client-preview";

const PREVIEW_VARS = {
  student_name: "Maria Silva",
  course_name: "Formação Exemplo",
  release_title: "Tema do mês",
  release_description: "Descrição resumida",
  release_syllabus: "Tópico 1\nTópico 2",
  professor_name: "Prof. Exemplo",
  live_date: "15/01/2027",
  live_time: "20:00",
  live_url: "https://exemplo.local/live",
  recording_url: "https://exemplo.local/gravacao",
};

interface TemplateFormProps {
  template: MessageTemplate;
  backHref?: string;
}

export function TemplateForm({
  template,
  backHref = "/admin/templates",
}: TemplateFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<TemplateFormInput>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      name: template.name,
      communication_type: template.communication_type,
      subject: template.subject,
      html_body: template.html_body,
      is_active: template.is_active,
    },
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const [subject, htmlBody, isActive] = useWatch({
    control: form.control,
    name: ["subject", "html_body", "is_active"],
  });
  const previewSubject = renderTemplate(subject, PREVIEW_VARS);
  const previewBody = renderTemplate(htmlBody, PREVIEW_VARS);

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await updateTemplate(template.id, values);
      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }
      router.push(
        result.id ? `/admin/templates/${result.id}` : "/admin/templates",
      );
      router.refresh();
    });
  });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <FormShell
        onSubmit={onSubmit}
        backHref={backHref}
        submitLabel="Salvar template"
        pending={pending}
        isDirty={isDirty}
        isEdit
        rootError={errors.root?.message}
        className="mx-0 max-w-none"
      >
        <FormSection
          icon={Mail}
          title="Mensagem"
          description="Nome do template e assunto do e-mail."
        >
          <Field id="name" label="Nome" error={errors.name?.message}>
            <Input id="name" {...register("name")} />
          </Field>
          <Field id="subject" label="Assunto" error={errors.subject?.message}>
            <Input id="subject" {...register("subject")} />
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

        <FormSection
          icon={Eye}
          title="Disponibilidade"
          description="Define se o template está ativo."
        >
          <ToggleCard
            icon={Eye}
            title="Template ativo"
            description="Desmarque para manter o template cadastrado, porém inativo."
            checked={isActive}
            onCheckedChange={(checked) =>
              form.setValue("is_active", checked, { shouldDirty: true })
            }
            span={6}
          />
        </FormSection>
        <input type="hidden" {...register("communication_type")} />
      </FormShell>

      <Alert className="lg:sticky lg:top-4">
        <AlertTitle>Prévia (somente local)</AlertTitle>
        <AlertDescription>
          <p className="font-medium">{previewSubject}</p>
          <div
            className="prose prose-invert prose-sm mt-3 max-w-none text-foreground"
            dangerouslySetInnerHTML={{ __html: previewBody }}
          />
        </AlertDescription>
      </Alert>
    </div>
  );
}
