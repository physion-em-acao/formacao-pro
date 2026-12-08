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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createStudent,
  updateStudent,
} from "@/lib/records/students/actions";
import type { Student } from "@/lib/records/students/queries";
import {
  studentFormSchema,
  type StudentFormInput,
} from "@/lib/records/students/schemas";
import { cn } from "@/lib/utils";

interface StudentFormProps {
  student?: Student;
  backHref?: string;
  /** Sem card externo — útil dentro de painéis/accordion. */
  embedded?: boolean;
}

function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border-subtle/80 bg-surface-elevated/35 p-4 sm:p-5",
        className,
      )}
    >
      <header className="mb-4">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        {description ? (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </header>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-4">
        {children}
      </div>
    </section>
  );
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export function StudentForm({
  student,
  backHref = "/admin/alunos",
  embedded = false,
}: StudentFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<StudentFormInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      full_name: student?.full_name ?? "",
      email: student?.email ?? "",
      phone: student?.phone ?? "",
      cpf: student?.cpf ?? "",
      address_street: student?.address_street ?? "",
      address_number: student?.address_number ?? "",
      address_complement: student?.address_complement ?? "",
      address_neighborhood: student?.address_neighborhood ?? "",
      address_city: student?.address_city ?? "",
      address_state: student?.address_state ?? "",
      address_postal_code: student?.address_postal_code ?? "",
      status: student?.status ?? "active",
      email_opt_in: student?.email_opt_in ?? true,
      whatsapp_opt_in: student?.whatsapp_opt_in ?? false,
      eduzz_buyer_id: student?.eduzz_buyer_id ?? "",
      notes: student?.notes ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = student
        ? await updateStudent(student.id, values)
        : await createStudent(values);

      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }

      router.push(result.id ? `/admin/alunos/${result.id}` : "/admin/alunos");
      router.refresh();
    });
  });

  const fields = (
    <>
      {form.formState.errors.root ? (
        <Alert variant="destructive">
          <AlertDescription>
            {form.formState.errors.root.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <FormSection
        title="Dados pessoais"
        description="Identificação principal do aluno."
      >
        <Field
          label="Nome completo"
          error={form.formState.errors.full_name?.message}
          className="sm:col-span-2"
        >
          <Input {...form.register("full_name")} />
        </Field>
        <Field
          label="E-mail"
          error={form.formState.errors.email?.message}
        >
          <Input type="email" {...form.register("email")} />
        </Field>
        <Field label="Telefone">
          <Input {...form.register("phone")} />
        </Field>
        <Field label="CPF">
          <Input
            inputMode="numeric"
            placeholder="000.000.000-00"
            {...form.register("cpf")}
          />
        </Field>
        <Field label="Status">
          <AdminSelectField
            value={form.watch("status")}
            onValueChange={(value) =>
              form.setValue("status", value as StudentFormInput["status"], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            options={[
              { value: "active", label: "Ativo" },
              { value: "inactive", label: "Inativo" },
            ]}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Endereço"
        description="Usado em comunicação e conferência com a Eduzz."
      >
        <Field label="Rua / logradouro" className="sm:col-span-2">
          <Input {...form.register("address_street")} />
        </Field>
        <Field label="Número">
          <Input {...form.register("address_number")} />
        </Field>
        <Field label="Complemento">
          <Input {...form.register("address_complement")} />
        </Field>
        <Field label="Bairro">
          <Input {...form.register("address_neighborhood")} />
        </Field>
        <Field label="CEP">
          <Input
            inputMode="numeric"
            placeholder="00000-000"
            {...form.register("address_postal_code")}
          />
        </Field>
        <Field label="Cidade">
          <Input {...form.register("address_city")} />
        </Field>
        <Field label="UF">
          <Input
            maxLength={2}
            placeholder="SP"
            className="uppercase"
            {...form.register("address_state")}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Integração e preferências"
        description="Vínculo Eduzz e consentimentos de contato."
      >
        <Field label="ID comprador Eduzz" className="sm:col-span-2">
          <Input {...form.register("eduzz_buyer_id")} />
        </Field>
        <div className="flex flex-col gap-3 rounded-xl border border-border-subtle/70 bg-card/50 px-3.5 py-3.5 sm:col-span-2 sm:flex-row sm:items-center sm:gap-6">
          <label className="flex items-center gap-2.5 text-sm text-foreground">
            <Checkbox
              checked={form.watch("email_opt_in")}
              onCheckedChange={(checked) =>
                form.setValue("email_opt_in", checked === true)
              }
            />
            Aceita e-mail marketing
          </label>
          <label className="flex items-center gap-2.5 text-sm text-foreground">
            <Checkbox
              checked={form.watch("whatsapp_opt_in")}
              onCheckedChange={(checked) =>
                form.setValue("whatsapp_opt_in", checked === true)
              }
            />
            Aceita WhatsApp
          </label>
        </div>
        <Field label="Observações" className="sm:col-span-2">
          <Textarea rows={4} {...form.register("notes")} />
        </Field>
      </FormSection>
    </>
  );

  if (embedded) {
    return (
      <form onSubmit={onSubmit} className="flex w-full flex-col gap-5">
        {fields}
        <div className="sticky bottom-0 z-10 -mx-1 border-t border-border-subtle/80 bg-card/95 px-1 pt-4 pb-1 backdrop-blur-sm">
          <FormFooterActions backHref={backHref}>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Salvando..."
                : student
                  ? "Salvar alterações"
                  : "Criar aluno"}
            </Button>
          </FormFooterActions>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className={formSurfaceClassName}>
      <div className={cn("flex flex-col gap-5", formFullWidthClassName)}>
        {fields}
      </div>
      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : student ? "Salvar alterações" : "Criar aluno"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
