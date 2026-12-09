import { beforeEach, describe, expect, it, vi } from "vitest";

const sendPushToRoles = vi.fn();
const recordNotificationForRoles = vi.fn();

vi.mock("./send", () => ({ sendPushToRoles }));
vi.mock("@/lib/notifications/record", () => ({ recordNotificationForRoles }));
vi.mock("./config", () => ({ isPushConfigured: () => true }));

const { buildSalePushPayload, notifySale } = await import("./sale-notification");

function nbsp(value: string) {
  return value.replace(/\u00a0/g, " ");
}

function supabaseWith(names: { student: string | null; course: string | null }) {
  return {
    from(table: string) {
      const api = {
        select: () => api,
        eq: () => api,
        maybeSingle: async () => ({
          data:
            table === "students"
              ? names.student && { full_name: names.student }
              : names.course && { name: names.course },
          error: null,
        }),
      };
      return api;
    },
  };
}

const details = {
  eduzzSaleId: "S1",
  studentId: "stu-1",
  amountCents: 49790,
  currency: "BRL",
  originLabel: "Instagram",
};

describe("buildSalePushPayload", () => {
  it("monta payload de nova venda", () => {
    const payload = buildSalePushPayload({
      ...details,
      studentName: "Maria Silva",
      courseName: "Formação Pro",
      isRenewal: false,
    });

    expect(payload.title).toBe("Nova venda");
    expect(nbsp(payload.body)).toBe("Maria Silva · Formação Pro · R$ 497,90 · Origem: Instagram");
    expect(payload.url).toBe("/admin/alunos/stu-1");
    expect(payload.tag).toBe("sale-S1");
  });

  it("usa título de renovação", () => {
    const payload = buildSalePushPayload({
      ...details,
      studentName: "Maria",
      courseName: "Curso",
      isRenewal: true,
    });
    expect(payload.title).toBe("Renovação");
  });
});

describe("notifySale", () => {
  beforeEach(() => {
    sendPushToRoles.mockReset();
    recordNotificationForRoles.mockReset();
  });

  it("envia para owner e admin com nomes do banco", async () => {
    await notifySale(supabaseWith({ student: "João", course: "Mentoria" }) as never, {
      ...details,
      courseId: "c-1",
      isRenewal: false,
    });

    expect(sendPushToRoles).toHaveBeenCalledTimes(1);
    const [roles, payload] = sendPushToRoles.mock.calls[0];
    expect(roles).toEqual(["owner", "admin"]);
    expect(nbsp(payload.body)).toBe("João · Mentoria · R$ 497,90 · Origem: Instagram");
  });

  it("grava o aviso na central com o mesmo conteúdo do push", async () => {
    await notifySale(supabaseWith({ student: "João", course: "Mentoria" }) as never, {
      ...details,
      courseId: "c-1",
      isRenewal: true,
    });

    expect(recordNotificationForRoles).toHaveBeenCalledTimes(1);
    const [roles, input] = recordNotificationForRoles.mock.calls[0];
    expect(roles).toEqual(["owner", "admin"]);
    expect(input).toMatchObject({
      kind: "renewal",
      title: "Renovação",
      url: "/admin/alunos/stu-1",
      dedupeKey: "sale-S1",
    });
  });

  it("não propaga erro do envio", async () => {
    sendPushToRoles.mockRejectedValueOnce(new Error("rede"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      notifySale(supabaseWith({ student: null, course: null }) as never, {
        ...details,
        courseId: "c-1",
        fallbackStudentName: "Comprador",
        isRenewal: true,
      }),
    ).resolves.toBeUndefined();

    expect(sendPushToRoles.mock.calls[0][1].body).toContain("Comprador · Curso");
    spy.mockRestore();
  });
});
