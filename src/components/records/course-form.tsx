"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, Eye, Plug } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { ToggleCard } from "@/components/admin/form/form-controls";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createCourse, updateCourse } from "@/lib/records/courses/actions";
import type { Course } from "@/lib/records/courses/queries";
import {
  courseFormSchema,
  type CourseFormInput,
} from "@/lib/records/courses/schemas";
import { slugify } from "@/lib/records/shared-client";

interface CourseFormProps {
  course?: Course;
  backHref?: string;
}

export function CourseForm({
  course,
  backHref = "/admin/cursos",
}: CourseFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<CourseFormInput>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      name: course?.name ?? "",
      slug: course?.slug ?? "",
      description: course?.description ?? "",
      is_active: course?.is_active ?? true,
      eduzz_product_id: course?.eduzz_product_id ?? "",
      nutror_course_hash: course?.nutror_course_hash ?? "",
    },
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const isActive = useWatch({ control: form.control, name: "is_active" });
  const isEdit = Boolean(course);

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = course
        ? await updateCourse(course.id, values)
        : await createCourse(values);

      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }

      router.push(result.id ? `/admin/cursos/${result.id}` : "/admin/cursos");
      router.refresh();
    });
  });

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel={isEdit ? "Salvar alterações" : "Criar curso"}
      pending={pending}
      isDirty={isDirty}
      isEdit={isEdit}
      rootError={errors.root?.message}
      createHint="Preencha os dados do curso"
    >
      <FormSection
        icon={BookOpen}
        title="Dados do curso"
        description="Como a formação aparece no painel."
      >
        <Field id="name" label="Nome" error={errors.name?.message} span={3}>
          <Input
            id="name"
            {...register("name", {
              onBlur: (event) => {
                if (!form.getValues("slug")) {
                  form.setValue("slug", slugify(event.target.value), { shouldDirty: true });
                }
              },
            })}
          />
        </Field>
        <Field
          id="slug"
          label="Slug"
          hint="Gerado a partir do nome se ficar vazio."
          error={errors.slug?.message}
          span={3}
        >
          <Input id="slug" {...register("slug")} />
        </Field>
        <Field id="description" label="Descrição">
          <Textarea id="description" rows={4} {...register("description")} />
        </Field>
      </FormSection>

      <FormSection
        icon={Plug}
        title="Integrações"
        description="Vínculos usados na sincronização de vendas e acesso."
      >
        <Field id="eduzz_product_id" label="ID produto Eduzz" span={3}>
          <Input id="eduzz_product_id" {...register("eduzz_product_id")} />
        </Field>
        <Field id="nutror_course_hash" label="Hash curso Nutror" span={3}>
          <Input id="nutror_course_hash" {...register("nutror_course_hash")} />
        </Field>
      </FormSection>

      <FormSection
        icon={Eye}
        title="Disponibilidade"
        description="Controla se o curso está em uso no painel."
      >
        <ToggleCard
          icon={Eye}
          title="Curso ativo"
          description="Desmarque para manter o curso cadastrado, porém inativo."
          checked={isActive}
          onCheckedChange={(checked) =>
            form.setValue("is_active", checked, { shouldDirty: true })
          }
        />
      </FormSection>
    </FormShell>
  );
}
