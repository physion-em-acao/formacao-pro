"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { FormFooterActions } from "@/components/admin/form-footer-actions";
import {
  formFullWidthClassName,
  formSurfaceClassName,
  nativeSelectClassName,
} from "@/components/admin/form-styles";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createReleaseContent } from "@/lib/releases/actions";
import {
  releaseContentFormSchema,
  type ReleaseContentFormInput,
} from "@/lib/releases/schemas";
import { cn } from "@/lib/utils";

interface ContentCreateFormProps {
  releases: Array<{ id: string; title: string }>;
  backHref?: string;
}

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
    <form onSubmit={onSubmit} className={formSurfaceClassName}>
      {form.formState.errors.root ? (
        <Alert variant="destructive" className={formFullWidthClassName}>
          <AlertDescription>
            {form.formState.errors.root.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Lançamento</Label>
        <select
          className={nativeSelectClassName}
          {...form.register("monthly_release_id")}
        >
          <option value="">Selecione</option>
          {releases.map((release) => (
            <option key={release.id} value={release.id}>
              {release.title}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Título</Label>
        <Input {...form.register("title")} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Tipo</Label>
        <select className={nativeSelectClassName} {...form.register("content_type")}>
          <option value="video">Vídeo</option>
          <option value="pdf">PDF</option>
          <option value="material">Material</option>
          <option value="link">Link</option>
          <option value="other">Outro</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Ordem</Label>
        <Input
          type="number"
          {...form.register("sort_order", { valueAsNumber: true })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>URL</Label>
        <Input {...form.register("content_url")} />
      </div>

      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Descrição</Label>
        <Textarea rows={3} {...form.register("description")} />
      </div>

      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending || releases.length === 0}>
          {pending ? "Salvando..." : "Criar conteúdo"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
