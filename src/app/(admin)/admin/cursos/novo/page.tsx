import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { CourseForm } from "@/components/records/course-form";
import { requirePermission } from "@/lib/auth/session";

export default function NewCoursePage() {
  return (
    <AdminRoute>
      <NewCourseContent />
    </AdminRoute>
  );
}

async function NewCourseContent() {
  await requirePermission("records:view");

  return (
    <>
      <PageHeader
        title="Novo curso"
        description="Cadastre um curso do catálogo."
      />
      <CourseForm />
    </>
  );
}
