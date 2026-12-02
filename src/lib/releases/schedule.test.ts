import { describe, expect, it } from "vitest";

import { computeScheduledAt, planCommunications } from "./schedule";

describe("schedule", () => {
  it("calcula antecedência em dias", () => {
    expect(computeScheduledAt("2027-01-25T20:00:00.000Z", 7)).toBe(
      "2027-01-18T20:00:00.000Z",
    );
  });

  it("não altera comunicações já enviadas ao reagendar", () => {
    const plans = planCommunications({
      liveAtIso: "2027-01-30T20:00:00.000Z",
      nowIso: "2027-01-01T12:00:00.000Z",
      rules: [
        {
          communication_type: "theme_announcement",
          days_before_live: 21,
          enabled: true,
        },
        {
          communication_type: "syllabus_announcement",
          days_before_live: 14,
          enabled: true,
        },
        {
          communication_type: "live_invitation",
          days_before_live: 7,
          enabled: true,
        },
      ],
      existing: [
        {
          communication_type: "theme_announcement",
          status: "sent",
          scheduled_at: "2027-01-04T20:00:00.000Z",
        },
      ],
      includeRecording: false,
    });

    const theme = plans.find(
      (plan) => plan.communication_type === "theme_announcement",
    );
    expect(theme?.action).toBe("keep");
    expect(theme?.scheduled_at).toBe("2027-01-04T20:00:00.000Z");
  });

  it("marca needs_admin_decision quando a data já passou", () => {
    const plans = planCommunications({
      liveAtIso: "2027-01-10T20:00:00.000Z",
      nowIso: "2027-01-05T12:00:00.000Z",
      rules: [
        {
          communication_type: "theme_announcement",
          days_before_live: 21,
          enabled: true,
        },
      ],
      existing: [],
      includeRecording: false,
    });

    expect(plans[0]?.status).toBe("needs_admin_decision");
  });
});
