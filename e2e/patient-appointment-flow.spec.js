import { test, expect } from "@playwright/test";

/**
 * Traces the one real workflow this whole app exists for:
 *
 *   1. Register patient
 *   2. Book appointment
 *   3. Update record
 *   4. Dashboard updates
 *
 * This requires the full stack running (frontend, backend, appointment
 * service, MongoDB) - see the "e2e" job in .github/workflows/test.yml,
 * which brings it all up via `docker compose up -d` before running this
 * file. Locally: `docker compose up -d` then `npx playwright test`.
 *
 * A timestamp suffix keeps each run's data unique, so the test is safe
 * to re-run against a database that already has data in it (e.g. from
 * seed.js) without colliding with an earlier run's patient.
 */

const runId = Date.now();
const patientName = `E2E Test Patient ${runId}`;
const patientEmail = `e2e.patient.${runId}@example.com`;
const doctorName = `Dr. E2E Tester ${runId}`;

// A week from today, formatted the way <input type="date"> expects.
const appointmentDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

const readDashboardCount = async (page, label) => {
  const card = page.locator(".dash-card", { hasText: label });
  const text = await card.locator(".dash-card-value").innerText();
  return Number(text);
};

test.describe("Register patient -> book appointment -> update record -> dashboard updates", () => {
  test("a full clinical workflow is reflected on the dashboard", async ({ page }) => {
    // ---- Baseline: read dashboard counts before making any changes ----
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

    const patientsBefore = await readDashboardCount(page, "Total Patients");
    const appointmentsBefore = await readDashboardCount(page, "Total Appointments");

    // ---- Step 1: Register patient ----
    await test.step("Register patient", async () => {
      await page.goto("/patients/add");

      await page.getByLabel("Full Name").fill(patientName);
      await page.getByLabel("Age").fill("34");
      await page.getByLabel("Gender").selectOption("Male");
      await page.getByLabel("Phone Number").fill("01012345678");
      await page.getByLabel("Email").fill(patientEmail);
      await page.getByLabel("Medical Condition").fill("Hypertension");

      await page.getByRole("button", { name: "Add Patient" }).click();

      await expect(page).toHaveURL(/\/patients$/);
      await expect(page.getByText(patientName)).toBeVisible();
    });

    // ---- Step 2: Book appointment ----
    await test.step("Book appointment", async () => {
      await page.goto("/appointments/add");

      await page.getByLabel("Patient").selectOption({ label: patientName });
      await page.getByLabel("Doctor Name").fill(doctorName);
      await page.getByLabel("Date").fill(appointmentDate);
      await page.getByLabel("Time").fill("10:30");
      await page.getByLabel("Reason").fill("Initial consultation");

      await page.getByRole("button", { name: "Add Appointment" }).click();

      await expect(page).toHaveURL(/\/appointments$/);
      await expect(page.getByText(patientName)).toBeVisible();
      await expect(page.getByText(doctorName)).toBeVisible();
    });

    // ---- Step 3: Update record ----
    await test.step("Update record", async () => {
      await page.goto("/medical-records");

      await page.getByRole("button", { name: new RegExp(patientName) }).click();
      await expect(page.getByRole("heading", { name: patientName })).toBeVisible();

      await page.getByRole("button", { name: "Update Record" }).click();
      await page.locator("#record-status").selectOption("Improving");
      await page
        .locator("#record-notes")
        .fill("Responding well to initial treatment - end-to-end test update.");

      await page.getByRole("button", { name: "Save" }).click();

      await expect(page.getByText("Medical record updated.")).toBeVisible();
      // The status badge next to "Update Record" should now read "Improving".

await expect(page.locator('section').getByText("Improving")).toBeVisible();

    });

    // ---- Step 4: Dashboard updates ----
    await test.step("Dashboard updates", async () => {
      await page.goto("/");

      // React Query's cache invalidation (triggered here by the mutations
      // above, and in a multi-device scenario by the Socket.IO broadcast -
      // see useRealtimeSync.js) means these counts should already reflect
      // the new patient/appointment without a manual refresh. We still
      // reload once to rule out relying on any single tab's in-memory
      // state, and confirm the numbers are correct from a fresh load too.
      await page.reload();

      await expect(async () => {
        const patientsAfter = await readDashboardCount(page, "Total Patients");
        const appointmentsAfter = await readDashboardCount(page, "Total Appointments");
        expect(patientsAfter).toBe(patientsBefore + 1);
        expect(appointmentsAfter).toBe(appointmentsBefore + 1);
      }).toPass({ timeout: 10_000 });

      await expect(page.getByText(patientName)).toBeVisible();
    });
  });
});
