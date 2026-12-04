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
}

export function StudentForm({
  student,
  backHref = "/admin/alunos",
}: StudentFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<StudentFormInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      full_name: student?.full_name ?? "",
      email: student?.email ?? "",
      phone: student?.phone ?? "",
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

      router.push("/admin/alunos");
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
        <Label>Nome completo</Label>
        <Input {...form.register("full_name")} />
        {form.formState.errors.full_name ? (
          <p className="text-xs text-destructive">
            {form.formState.errors.full_name.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>E-mail</Label>
        <Input type="email" {...form.register("email")} />
        {form.formState.errors.email ? (
          <p className="text-xs text-destructive">
            {form.formState.errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Telefone</Label>
        <Input {...form.register("phone")} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Status</Label>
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
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>ID comprador Eduzz</Label>
        <Input {...form.register("eduzz_buyer_id")} />
      </div>

      <div className="flex flex-col justify-end gap-3 self-stretch py-1">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={form.watch("email_opt_in")}
            onCheckedChange={(checked) =>
              form.setValue("email_opt_in", checked === true)
            }
          />
          Aceita e-mail marketing
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={form.watch("whatsapp_opt_in")}
            onCheckedChange={(checked) =>
              form.setValue("whatsapp_opt_in", checked === true)
            }
          />
          Aceita WhatsApp
        </label>
      </div>

      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Observações</Label>
        <Textarea rows={4} {...form.register("notes")} />
      </div>

      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : student ? "Salvar alterações" : "Criar aluno"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
