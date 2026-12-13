import { expect, test } from "@playwright/test";

test.describe("EventHub end-to-end workflows", () => {
  test("regular user registers, logs in, searches, books, views, and cancels booking with seat restoration", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/register");

    await page.getByLabel(/full name/i).fill("E2E Customer");
    await page.getByLabel(/email/i).fill("e2e.customer@example.com");
    await page.getByLabel(/^password$/i).fill("Password@123");
    await page.getByLabel(/confirm password/i).fill("Password@123");
    await page.getByRole("button", { name: /create account/i }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText(/account created/i)).toBeVisible();

    await page.getByLabel(/email/i).fill("e2e.customer@example.com");
    await page.getByLabel(/^password$/i).fill("Password@123");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/events$/);
    await expect(
      page.getByRole("heading", { name: /discover your next experience/i })
    ).toBeVisible();

    // Filter events by category and search
    await page.getByRole("button", { name: /^concerts$/i }).click();
    await expect(page.getByText("Symphony Under the Stars")).toBeVisible();
    await expect(page.getByText("120 seats available")).toBeVisible();

    // Book 2 tickets
    await page.getByRole("button", { name: /book tickets/i }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /increase ticket quantity/i }).click();
    await expect(dialog.getByTestId("booking-total")).toHaveText("$99.98");
    await dialog.getByRole("button", { name: /confirm booking/i }).click();

    await expect(dialog.getByText(/booking confirmed/i)).toBeVisible();
    await dialog.getByRole("link", { name: /view my bookings/i }).click();

    await expect(page).toHaveURL(/\/my-bookings$/);
    await expect(
      page.getByRole("heading", { name: "Symphony Under the Stars" })
    ).toBeVisible();
    await expect(page.getByText("$99.98")).toBeVisible();
    await expect(page.getByText("CONFIRMED", { exact: true })).toBeVisible();

    // Cancel booking
    await page.getByRole("button", { name: /cancel booking/i }).click();
    const cancelDialog = page.getByRole("dialog");
    await cancelDialog
      .getByRole("button", { name: /confirm cancellation/i })
      .click();

    await expect(page.getByText("CANCELLED", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /cancel booking/i })
    ).toHaveCount(0);

    // Verify seats restored on events discovery
    await page.getByRole("link", { name: /discover events/i }).click();
    await expect(page).toHaveURL(/\/events$/);
    await expect(page.getByText("120 seats available")).toBeVisible();

    // Regular user cannot access /admin via direct URL navigation
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/events$/);

    // Responsive check across mobile, tablet, laptop, and desktop viewports
    for (const vp of [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
  });

  test("administrator creates, edits, adds seats, and deletes an event", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/login");
    await page.getByLabel(/email/i).fill("admin@example.com");
    await page.getByLabel(/^password$/i).fill("Admin@123");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: /admin dashboard/i })
    ).toBeVisible();

    // Create event
    await page.getByRole("link", { name: /create event/i }).first().click();
    await expect(page).toHaveURL(/\/admin\/events\/new$/);

    await page.getByLabel(/event code/i).fill("E2E-TEST-01");
    await page.getByLabel(/event name/i).fill("E2E Synthwave Live");
    await page.getByLabel(/venue/i).fill("Cyber Hall");
    await page.getByLabel(/category/i).selectOption("concert");
    await page.getByLabel(/date & time/i).fill("2027-06-15T20:00");
    await page.getByLabel(/ticket price/i).fill("55.50");
    await page.getByLabel(/available seats/i).fill("40");
    await page.getByRole("button", { name: /create event/i }).click();

    await expect(page).toHaveURL(/\/admin\/events$/);
    await expect(page.getByText("E2E Synthwave Live").first()).toBeVisible();

    // Edit event
    await page
      .getByRole("button", { name: "Edit E2E Synthwave Live" })
      .click();
    await expect(page).toHaveURL(/\/admin\/events\/.+\/edit$/);
    await page.getByLabel(/event name/i).fill("E2E Synthwave Live Deluxe");
    await page.getByRole("button", { name: /save changes/i }).click();

    await expect(page).toHaveURL(/\/admin\/events$/);
    await expect(
      page.getByText("E2E Synthwave Live Deluxe").first()
    ).toBeVisible();

    // Add seats
    await page
      .getByRole("button", { name: "Add seats to E2E Synthwave Live Deluxe" })
      .click();
    const seatDialog = page.getByRole("dialog");
    await seatDialog.getByLabel(/additional seats/i).fill("15");
    await expect(seatDialog.getByTestId("projected-seats")).toHaveText("55");
    await seatDialog.getByRole("button", { name: /confirm add seats/i }).click();

    await expect(seatDialog).toBeHidden();
    await expect(page.getByRole("cell", { name: "55", exact: true })).toBeVisible();

    // Delete event (no bookings)
    await page
      .getByRole("button", { name: "Delete E2E Synthwave Live Deluxe" })
      .click();
    const deleteDialog = page.getByRole("dialog");
    await deleteDialog.getByRole("button", { name: /delete event/i }).click();

    await expect(deleteDialog).toBeHidden();
    await expect(page.getByText("E2E Synthwave Live Deluxe")).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });
});
