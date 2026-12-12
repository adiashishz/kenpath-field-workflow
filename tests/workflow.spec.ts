import { test, expect, type Page } from "@playwright/test";
const password = process.env.TEST_DEMO_PASSWORD ?? "Anchal-Demo-26";
async function signIn(page: Page, role: string) {
  await page.locator("[name=role]").selectOption(role);
  await page.locator("[name=password]").fill(password);
  await page
    .getByRole("button", { name: "प्रवेश करें (Sign in)", exact: true })
    .click();
}
test("a case moves through correction, verification and officer review", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveURL(/login/);
  await signIn(page, "counter");
  await page.getByRole("link", { name: "नया आवेदन दर्ज करें" }).click();
  await page.getByLabel("आवेदक का नाम (Applicant name)").fill("Test Applicant");
  await page
    .getByRole("combobox", { name: "अंचल (Circle)", exact: true })
    .selectOption({ label: "गरखा (Garkha)" });
  await page.getByLabel("आय का स्रोत (Income source)").fill("Pension");
  await page.locator("[name=income]").fill("72000");
  await page
    .locator("[name=evidence]")
    .fill("The pension slip is very blurry.");
  await page.getByRole("button", { name: "आवेदन दर्ज करें" }).click();
  await expect(
    page.getByRole("heading", { name: "Test Applicant" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "सुझाव देखें" }).click();
  await expect(page.locator(".brief")).toContainText(
    "स्थानीय पाठ सहायक (Local text assistant)",
  );
  await expect(page.locator(".brief")).toContainText(
    "कौन-सा हिस्सा पढ़ा नहीं जा रहा",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  const stale = await context.newPage();
  await stale.goto(page.url());
  await page.locator("[name=note]").fill("Please provide a clear copy.");
  await page.getByRole("button", { name: "सुधार के लिए लौटाएँ" }).click();
  await expect(page.getByText("कार्रवाई दर्ज हो गई है।")).toBeVisible();
  await stale.locator("[name=note]").fill("पुरानी जाँच टिप्पणी");
  await stale.getByRole("button", { name: "सत्यापन के लिए भेजें" }).click();
  await expect(stale.locator("main").getByRole("alert")).toContainText(
    "आवेदन बदल चुका",
  );
  await stale.close();
  await page.locator("[name=evidence]").fill("Saaf copy mil gayi.");
  await page.locator("[name=note]").fill("सुधार का मिलान किया।");
  await page.getByRole("button", { name: "सुधार दर्ज करके फिर भेजें" }).click();
  await expect(page.locator(".heading .pill")).toHaveText(
    "प्रारंभिक जाँच (Initial review)",
  );
  await page
    .getByRole("textbox", { name: "कार्रवाई का कारण" })
    .fill("प्रारंभिक जाँच पूरी हुई।");
  await page.getByRole("button", { name: "सत्यापन के लिए भेजें" }).click();
  await expect(page.locator("[name=note]")).toHaveCount(0);
  await page.getByRole("button", { name: "उस भूमिका से प्रवेश करें" }).click();
  await signIn(page, "field");
  await page.getByRole("button", { name: "सुझाव देखें" }).click();
  await expect(page.locator(".brief")).toContainText("स्थानीय सत्यापन");
  await page.locator("[name=note]").fill("पेंशन और वार्षिक आय का मिलान हुआ।");
  await page.getByRole("button", { name: "जाँच रिपोर्ट भेजें" }).click();
  await page.getByRole("button", { name: "उस भूमिका से प्रवेश करें" }).click();
  await signIn(page, "officer");
  await page.getByRole("button", { name: "सुझाव देखें" }).click();
  await expect(page.locator(".brief")).toContainText("जाँच रिपोर्ट");
  await page.locator("[name=note]").fill("पर्ची और जाँच रिपोर्ट में आय समान है।");
  await page
    .getByRole("button", { name: "स्वीकृत करें (Approve)", exact: true })
    .click();
  await expect(page.locator(".heading .pill")).toHaveText("स्वीकृत (Approved)");
  await expect(page.locator(".timeline li")).toHaveCount(6);
  await expect(page.locator(".timeline")).toContainText("पूर्व विवरण");
  await expect(page.locator(".timeline")).toContainText("Saaf copy mil gayi.");
  await page.reload();
  await expect(page.locator("[name=note]")).toHaveCount(0);
});
