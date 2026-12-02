import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { CourseForm } from "@/components/records/course-form";
import { requirePermission } from "@/lib/auth/session";
import { getCourse } from "@/lib/records/courses/queries";

export default function EditCoursePage({
  params,
}: PageProps<"/admin/cursos/[id]">) {
  return (
    <AdminRoute>
      <EditCourseContent params={params} />
    </AdminRoute>
  );
}

async function EditCourseContent({
  params,
}: Pick<PageProps<"/admin/cursos/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const course = await getCourse(id);

  if (!course) {
    notFound();
  }

  return (
    <>
      <PageHeader title={course.name} description="Atualize os dados do curso." />
      <CourseForm course={course} />
    </>
  );
}
