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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createEnrollment,
  updateEnrollment,
} from "@/lib/records/enrollments/actions";
import type { EnrollmentListItem } from "@/lib/records/enrollments/queries";
import {
  enrollmentFormSchema,
  type EnrollmentFormInput,
} from "@/lib/records/enrollments/schemas";
import { cn } from "@/lib/utils";

interface EnrollmentFormProps {
  enrollment?: EnrollmentListItem;
  students: Array<{ id: string; full_name: string; email: string }>;
  courses: Array<{ id: string; name: string }>;
  backHref?: string;
}

export function EnrollmentForm({
  enrollment,
  students,
  courses,
  backHref = "/admin/matriculas",
}: EnrollmentFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<EnrollmentFormInput>({
    resolver: zodResolver(enrollmentFormSchema),
    defaultValues: {
      student_id: enrollment?.student_id ?? "",
      course_id: enrollment?.course_id ?? "",
      status: enrollment?.status ?? "active",
      expires_at: enrollment?.expires_at?.slice(0, 10) ?? "",
      eduzz_transaction_id: enrollment?.eduzz_transaction_id ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = enrollment
        ? await updateEnrollment(enrollment.id, values)
        : await createEnrollment(values);

      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }

      router.push("/admin/matriculas");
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
        <Label>Aluno</Label>
        <AdminSelectField
          value={form.watch("student_id")}
          onValueChange={(value) =>
            form.setValue("student_id", value, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          emptyLabel="Selecione"
          options={students.map((student) => ({
            value: student.id,
            label: `${student.full_name} (${student.email})`,
          }))}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Curso</Label>
        <AdminSelectField
          value={form.watch("course_id")}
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
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Status da matrícula</Label>
        <AdminSelectField
          value={form.watch("status")}
          onValueChange={(value) =>
            form.setValue("status", value as EnrollmentFormInput["status"], {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          options={[
            { value: "pending", label: "Pendente" },
            { value: "active", label: "Ativa" },
            { value: "cancelled", label: "Cancelada" },
            { value: "completed", label: "Concluída" },
            { value: "expired", label: "Expirada" },
          ]}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Expira em</Label>
        <Input type="date" {...form.register("expires_at")} />
      </div>
      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>ID transação Eduzz</Label>
        <Input {...form.register("eduzz_transaction_id")} />
      </div>
      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending}>
          {pending
            ? "Salvando..."
            : enrollment
              ? "Salvar alterações"
              : "Criar matrícula"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
