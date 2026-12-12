import { test, expect, type Page } from "@playwright/test";
const password = process.env.TEST_DEMO_PASSWORD ?? "Anchal-Demo-26";
async function signIn(page: Page, role: string) {
  await page.locator("[name=role]").selectOption(role);
  await page.locator("[name=password]").fill(password);
  await page.getByRole("button", { name: "प्रवेश करें", exact: true }).click();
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
  await page.locator("[name=applicant]").fill("अभ्यास आवेदक");
  await page.locator("[name=circle]").selectOption("गरखा");
  await page.locator("[name=source]").fill("पेंशन");
  await page.locator("[name=income]").fill("72000");
  await page.locator("[name=evidence]").fill("पेंशन पर्ची की प्रति धुंधली है।");
  await page.getByRole("button", { name: "आवेदन दर्ज करें" }).click();
  await expect(page.getByRole("heading", { name: "अभ्यास आवेदक" })).toBeVisible();
  await page.getByRole("button", { name: "सुझाव देखें" }).click();
  await expect(page.locator(".brief")).toContainText("स्थानीय पाठ सहायक");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  const stale = await context.newPage();
  await stale.goto(page.url());
  await page.locator("[name=note]").fill("स्पष्ट प्रति उपलब्ध कराएँ।");
  await page.getByRole("button", { name: "सुधार के लिए लौटाएँ" }).click();
  await expect(page.getByText("कार्रवाई दर्ज हो गई है।")).toBeVisible();
  await stale.locator("[name=note]").fill("पुरानी जाँच टिप्पणी");
  await stale.getByRole("button", { name: "सत्यापन के लिए भेजें" }).click();
  await expect(stale.locator("main").getByRole("alert")).toContainText(
    "आवेदन बदल चुका",
  );
  await stale.close();
  await page.locator("[name=evidence]").fill("स्पष्ट पेंशन पर्ची प्राप्त हुई।");
  await page.locator("[name=note]").fill("सुधार का मिलान किया।");
  await page.getByRole("button", { name: "सुधार दर्ज करके फिर भेजें" }).click();
  await expect(page.locator(".heading .pill")).toHaveText("प्रारंभिक जाँच");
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
  await page.getByRole("button", { name: "स्वीकृत करें", exact: true }).click();
  await expect(page.locator(".heading .pill")).toHaveText("स्वीकृत");
  await expect(page.locator(".timeline li")).toHaveCount(6);
  await expect(page.locator(".timeline")).toContainText("पूर्व विवरण");
  await page.reload();
  await expect(page.locator("[name=note]")).toHaveCount(0);
});
