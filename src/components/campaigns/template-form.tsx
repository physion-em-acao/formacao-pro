"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { FormFooterActions } from "@/components/admin/form-footer-actions";
import { formSurfaceStackedClassName } from "@/components/admin/form-styles";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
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
}

export function TemplateForm({ template }: TemplateFormProps) {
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

  const subject = form.watch("subject");
  const htmlBody = form.watch("html_body");
  const previewSubject = renderTemplate(subject, PREVIEW_VARS);
  const previewBody = renderTemplate(htmlBody, PREVIEW_VARS);

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await updateTemplate(template.id, values);
      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }
      router.push("/admin/templates");
      router.refresh();
    });
  });

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form
        onSubmit={onSubmit}
        className={cn(formSurfaceStackedClassName, "h-full")}
      >
        {form.formState.errors.root ? (
          <Alert variant="destructive">
            <AlertDescription>
              {form.formState.errors.root.message}
            </AlertDescription>
          </Alert>
        ) : null}
        <div className="flex flex-col gap-1.5">
          <Label>Nome</Label>
          <Input {...form.register("name")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Assunto</Label>
          <Input {...form.register("subject")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Corpo HTML</Label>
          <Textarea rows={12} {...form.register("html_body")} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={form.watch("is_active")}
            onCheckedChange={(checked) =>
              form.setValue("is_active", checked === true)
            }
          />
          Template ativo
        </label>
        <input type="hidden" {...form.register("communication_type")} />
        <FormFooterActions backHref="/admin/templates">
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : "Salvar template"}
          </Button>
        </FormFooterActions>
      </form>

      <Alert>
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
