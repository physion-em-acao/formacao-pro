"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MapPin, MessageCircle, Settings2, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { SegmentedChoice, ToggleCard } from "@/components/admin/form/form-controls";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { withMask } from "@/components/admin/form/with-mask";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createStudent, updateStudent } from "@/lib/records/students/actions";
import { maskCpf, maskPhone, maskPostalCode } from "@/lib/records/students/format";
import type { Student } from "@/lib/records/students/queries";
import {
  STUDENT_STATUS_LABELS,
  studentFormSchema,
  type StudentFormInput,
} from "@/lib/records/students/schemas";

interface StudentFormProps {
  student?: Student;
  backHref?: string;
}

const STATUS_OPTIONS = (
  Object.keys(STUDENT_STATUS_LABELS) as Array<StudentFormInput["status"]>
).map((value) => ({ value, label: STUDENT_STATUS_LABELS[value] }));

function defaultValues(student?: Student): StudentFormInput {
  return {
    full_name: student?.full_name ?? "",
    email: student?.email ?? "",
    phone: maskPhone(student?.phone ?? ""),
    cpf: maskCpf(student?.cpf ?? ""),
    address_street: student?.address_street ?? "",
    address_number: student?.address_number ?? "",
    address_complement: student?.address_complement ?? "",
    address_neighborhood: student?.address_neighborhood ?? "",
    address_city: student?.address_city ?? "",
    address_state: student?.address_state ?? "",
    address_postal_code: maskPostalCode(student?.address_postal_code ?? ""),
    status: student?.status ?? "active",
    email_opt_in: student?.email_opt_in ?? true,
    whatsapp_opt_in: student?.whatsapp_opt_in ?? false,
    eduzz_buyer_id: student?.eduzz_buyer_id ?? "",
    notes: student?.notes ?? "",
  };
}

export function StudentForm({ student, backHref = "/admin/alunos" }: StudentFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<StudentFormInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: defaultValues(student),
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const [emailOptIn, whatsappOptIn, status] = useWatch({
    control: form.control,
    name: ["email_opt_in", "whatsapp_opt_in", "status"],
  });
  const isEdit = Boolean(student);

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

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel={isEdit ? "Salvar alterações" : "Criar aluno"}
      pending={pending}
      isDirty={isDirty}
      isEdit={isEdit}
      rootError={errors.root?.message}
      createHint="Preencha os dados do aluno"
    >
        <FormSection
          icon={UserRound}
          title="Dados pessoais"
          description="Como o aluno é identificado no painel e na Eduzz."
        >
          <Field id="full_name" label="Nome completo" error={errors.full_name?.message}>
            <Input id="full_name" autoComplete="name" {...register("full_name")} />
          </Field>
          <Field id="email" label="E-mail" error={errors.email?.message} span={3}>
            <Input id="email" type="email" autoComplete="email" {...register("email")} />
          </Field>
          <Field
            id="phone"
            label="Celular / telefone"
            hint="Com DDD — usado no WhatsApp."
            error={errors.phone?.message}
            span={3}
          >
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="(11) 91234-5678"
              {...withMask(register("phone"), maskPhone)}
            />
          </Field>
          <Field id="cpf" label="CPF" error={errors.cpf?.message} span={3}>
            <Input
              id="cpf"
              inputMode="numeric"
              placeholder="000.000.000-00"
              {...withMask(register("cpf"), maskCpf)}
            />
          </Field>
        </FormSection>

        <FormSection
          icon={MapPin}
          title="Endereço"
          description="Opcional. Ajuda na conferência de dados com a Eduzz."
        >
          <Field id="cep" label="CEP" error={errors.address_postal_code?.message} span={2}>
            <Input
              id="cep"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              {...withMask(register("address_postal_code"), maskPostalCode)}
            />
          </Field>
          <Field id="street" label="Rua / logradouro" span={4}>
            <Input id="street" autoComplete="address-line1" {...register("address_street")} />
          </Field>
          <Field id="number" label="Número" span={2}>
            <Input id="number" {...register("address_number")} />
          </Field>
          <Field id="complement" label="Complemento" span={4}>
            <Input
              id="complement"
              placeholder="Apto, bloco, sala…"
              autoComplete="address-line2"
              {...register("address_complement")}
            />
          </Field>
          <Field id="neighborhood" label="Bairro" span={3}>
            <Input id="neighborhood" {...register("address_neighborhood")} />
          </Field>
          <Field id="city" label="Cidade" span={2}>
            <Input id="city" autoComplete="address-level2" {...register("address_city")} />
          </Field>
          <Field id="state" label="UF" span={1}>
            <Input
              id="state"
              maxLength={2}
              placeholder="SP"
              autoComplete="address-level1"
              className="uppercase"
              {...register("address_state")}
            />
          </Field>
        </FormSection>

        <FormSection
          icon={MessageCircle}
          title="Comunicação"
          description="Canais de contato autorizados pelo aluno."
        >
          <ToggleCard
            icon={Mail}
            title="E-mail marketing"
            description="Recebe campanhas e novidades por e-mail."
            checked={emailOptIn}
            onCheckedChange={(checked) =>
              form.setValue("email_opt_in", checked, { shouldDirty: true })
            }
          />
          <ToggleCard
            icon={MessageCircle}
            title="WhatsApp"
            description="Pode receber mensagens no WhatsApp."
            checked={whatsappOptIn}
            onCheckedChange={(checked) =>
              form.setValue("whatsapp_opt_in", checked, { shouldDirty: true })
            }
          />
        </FormSection>

        <FormSection
          icon={Settings2}
          title="Administrativo"
          description="Uso interno da equipe — não aparece para o aluno."
        >
          <Field id="status" label="Cadastro" span={3}>
            <SegmentedChoice
              label="Status do cadastro"
              value={status}
              options={STATUS_OPTIONS}
              onChange={(value) =>
                form.setValue("status", value, { shouldDirty: true, shouldValidate: true })
              }
            />
          </Field>
          <Field
            id="eduzz_buyer_id"
            label="ID comprador Eduzz"
            hint="Preenchido pela sincronização."
            span={3}
          >
            <Input id="eduzz_buyer_id" {...register("eduzz_buyer_id")} />
          </Field>
          <Field id="notes" label="Observações">
            <Textarea
              id="notes"
              rows={3}
              placeholder="Combinados, histórico de atendimento…"
              {...register("notes")}
            />
          </Field>
        </FormSection>
    </FormShell>
  );
}
