"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck, Plug, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AdminSelectField } from "@/components/admin/admin-select-field";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import {
  createEnrollment,
  updateEnrollment,
} from "@/lib/records/enrollments/actions";
import type { EnrollmentListItem } from "@/lib/records/enrollments/queries";
import {
  enrollmentFormSchema,
  type EnrollmentFormInput,
} from "@/lib/records/enrollments/schemas";

interface EnrollmentFormProps {
  enrollment?: EnrollmentListItem;
  students: Array<{ id: string; full_name: string; email: string }>;
  courses: Array<{ id: string; name: string }>;
  backHref?: string;
}

const STATUS_OPTIONS: Array<{ value: EnrollmentFormInput["status"]; label: string }> = [
  { value: "pending", label: "Pendente" },
  { value: "active", label: "Ativa" },
  { value: "cancelled", label: "Cancelada" },
  { value: "completed", label: "Concluída" },
  { value: "expired", label: "Expirada" },
];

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
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const [studentId, courseId, status] = useWatch({
    control: form.control,
    name: ["student_id", "course_id", "status"],
  });
  const isEdit = Boolean(enrollment);

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = enrollment
        ? await updateEnrollment(enrollment.id, values)
        : await createEnrollment(values);

      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }

      router.push(result.id ? `/admin/matriculas/${result.id}` : backHref);
      router.refresh();
    });
  });

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel={isEdit ? "Salvar alterações" : "Criar matrícula"}
      pending={pending}
      isDirty={isDirty}
      isEdit={isEdit}
      rootError={errors.root?.message}
      createHint="Preencha os dados da matrícula"
    >
      <FormSection
        icon={UserRound}
        title="Aluno e curso"
        description="Quem está matriculado e em qual formação."
      >
        <Field id="student_id" label="Aluno" error={errors.student_id?.message} span={3}>
          <AdminSelectField
            id="student_id"
            value={studentId}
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
        </Field>
        <Field id="course_id" label="Curso" error={errors.course_id?.message} span={3}>
          <AdminSelectField
            id="course_id"
            value={courseId}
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
        </Field>
      </FormSection>

      <FormSection
        icon={ClipboardCheck}
        title="Situação"
        description="Status atual e validade do acesso."
      >
        <Field id="status" label="Status da matrícula" error={errors.status?.message} span={3}>
          <AdminSelectField
            id="status"
            value={status}
            onValueChange={(value) =>
              form.setValue("status", value as EnrollmentFormInput["status"], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            options={STATUS_OPTIONS}
          />
        </Field>
        <Field id="expires_at" label="Expira em" error={errors.expires_at?.message} span={3}>
          <Input id="expires_at" type="date" {...register("expires_at")} />
        </Field>
      </FormSection>

      <FormSection
        icon={Plug}
        title="Integrações"
        description="Referência da venda na plataforma de pagamento."
      >
        <Field
          id="eduzz_transaction_id"
          label="ID transação Eduzz"
          error={errors.eduzz_transaction_id?.message}
        >
          <Input id="eduzz_transaction_id" {...register("eduzz_transaction_id")} />
        </Field>
      </FormSection>
    </FormShell>
  );
}
