"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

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
import { createLocalCampaign } from "@/lib/campaigns/actions";
import {
  campaignFormSchema,
  type CampaignFormInput,
} from "@/lib/campaigns/schemas";
import { cn } from "@/lib/utils";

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
    <form onSubmit={onSubmit} className={formSurfaceClassName}>
      {form.formState.errors.root ? (
        <Alert variant="destructive" className={formFullWidthClassName}>
          <AlertDescription>
            {form.formState.errors.root.message}
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <Label>Nome interno</Label>
        <Input {...form.register("name")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Assunto</Label>
        <Input {...form.register("subject")} />
      </div>
      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Tag de audiência (opcional)</Label>
        <Input {...form.register("audience_tag")} />
      </div>
      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Corpo HTML</Label>
        <Textarea rows={12} {...form.register("html_body")} />
      </div>
      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending}>
          {pending ? "Criando..." : "Criar campanha local"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
