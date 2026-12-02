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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCourse, updateCourse } from "@/lib/records/courses/actions";
import type { Course } from "@/lib/records/courses/queries";
import {
  courseFormSchema,
  type CourseFormInput,
} from "@/lib/records/courses/schemas";
import { slugify } from "@/lib/records/shared-client";
import { cn } from "@/lib/utils";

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

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = course
        ? await updateCourse(course.id, values)
        : await createCourse(values);

      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }

      router.push("/admin/cursos");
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
        <Label>Nome</Label>
        <Input
          {...form.register("name")}
          onBlur={(event) => {
            if (!form.getValues("slug")) {
              form.setValue("slug", slugify(event.target.value));
            }
          }}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Slug</Label>
        <Input {...form.register("slug")} />
        {form.formState.errors.slug ? (
          <p className="text-xs text-destructive">
            {form.formState.errors.slug.message}
          </p>
        ) : null}
      </div>
      <div className={cn("flex flex-col gap-1.5", formFullWidthClassName)}>
        <Label>Descrição</Label>
        <Textarea rows={4} {...form.register("description")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>ID produto Eduzz</Label>
        <Input {...form.register("eduzz_product_id")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Hash curso Nutror</Label>
        <Input {...form.register("nutror_course_hash")} />
      </div>
      <label className="flex items-center gap-2 self-end text-sm">
        <Checkbox
          checked={form.watch("is_active")}
          onCheckedChange={(checked) =>
            form.setValue("is_active", checked === true)
          }
        />
        Curso ativo
      </label>
      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : course ? "Salvar alterações" : "Criar curso"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
