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
        <select className={nativeSelectClassName} {...form.register("student_id")}>
          <option value="">Selecione</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.full_name} ({student.email})
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Curso</Label>
        <select className={nativeSelectClassName} {...form.register("course_id")}>
          <option value="">Selecione</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Status da matrícula</Label>
        <select className={nativeSelectClassName} {...form.register("status")}>
          <option value="pending">Pendente</option>
          <option value="active">Ativa</option>
          <option value="cancelled">Cancelada</option>
          <option value="completed">Concluída</option>
          <option value="expired">Expirada</option>
        </select>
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
