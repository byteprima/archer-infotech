import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CLOSED_LEAD_STATUSES,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  LEGACY_STATUS_MAP,
  isLeadStatus,
  leadPriorityLabel,
  leadStatusLabel,
} from "./lifecycle";

describe("lead lifecycle", () => {
  it("labels every status", () => {
    // A missing label renders as the raw enum name on screen, which is the
    // exact thing the spec asks us not to show.
    for (const status of LEAD_STATUSES) {
      assert.ok(LEAD_STATUS_LABELS[status], `no label for ${status}`);
      assert.notEqual(LEAD_STATUS_LABELS[status], status);
    }
  });

  it("treats closed statuses as a subset of all statuses", () => {
    for (const status of CLOSED_LEAD_STATUSES) {
      assert.ok(LEAD_STATUSES.includes(status), `${status} is not a status`);
    }
  });

  it("offers exactly the eight follow-up statuses", () => {
    assert.deepEqual(
      LEAD_STATUSES.map((status) => LEAD_STATUS_LABELS[status]),
      ["New", "In Progress", "Interested", "Required Demo", "Admitted", "Not Interested", "No Response", "Closed"],
    );
  });

  it("counts an admitted lead as closed and an in-progress one as open", () => {
    assert.ok(CLOSED_LEAD_STATUSES.includes("ADMITTED"));
    assert.ok(!CLOSED_LEAD_STATUSES.includes("IN_PROGRESS"));
    assert.ok(!CLOSED_LEAD_STATUSES.includes("INTERESTED"));
  });

  it("maps every legacy value onto a real status", () => {
    for (const [legacy, mapped] of Object.entries(LEGACY_STATUS_MAP)) {
      assert.ok(
        LEAD_STATUSES.includes(mapped),
        `${legacy} maps to ${mapped}, which is not a status`,
      );
    }
  });

  it("recognises new values and rejects the old lowercase ones", () => {
    assert.ok(isLeadStatus("DEMO_REQUIRED"));
    assert.ok(!isLeadStatus("new"));
    assert.ok(!isLeadStatus("ADMISSION_CONFIRMED"));
    assert.ok(!isLeadStatus("nonsense"));
  });

  it("falls back to the raw value rather than blanking it", () => {
    // An unrecognised status must still be visible; showing "—" would hide
    // that a row needs attention.
    assert.equal(leadStatusLabel("DEMO_REQUIRED"), "Required Demo");
    // Rows not yet migrated read as their new status.
    assert.equal(leadStatusLabel("ADMISSION_CONFIRMED"), "Admitted");
    assert.equal(leadStatusLabel("LOST"), "Closed");
    assert.equal(leadStatusLabel("something-old"), "something-old");
    assert.equal(leadStatusLabel(null), "—");
    assert.equal(leadPriorityLabel("HOT"), "Hot");
    assert.equal(leadPriorityLabel(null), "—");
  });
});
