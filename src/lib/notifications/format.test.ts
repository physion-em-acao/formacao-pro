import { describe, expect, it } from "vitest";

import { formatNotificationTime } from "./format";

const NOW = Date.parse("2026-12-09T15:00:00Z");
const ago = (ms: number) => new Date(NOW - ms).toISOString();

describe("formatNotificationTime", () => {
  it("mostra 'agora' para menos de um minuto", () => {
    expect(formatNotificationTime(ago(20_000), NOW)).toBe("agora");
  });

  it("usa minutos, horas e dias relativos", () => {
    expect(formatNotificationTime(ago(5 * 60_000), NOW)).toBe("há 5 minutos");
    expect(formatNotificationTime(ago(3 * 3_600_000), NOW)).toBe("há 3 horas");
    expect(formatNotificationTime(ago(24 * 3_600_000), NOW)).toBe("ontem");
  });

  it("mostra a data após uma semana", () => {
    expect(formatNotificationTime("2026-11-20T15:00:00Z", NOW)).toBe("20/11/2026");
  });
});
