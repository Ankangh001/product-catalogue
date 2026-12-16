import { test, expect } from "@playwright/test";

test("guest can find a product and email sales", async ({ page, request }) => {
    const external = [];
    page.on("request", (r) => {
        if (r.url().includes("fakestoreapi.com")) external.push(r.url());
    });
    await page.goto("/");
    await expect(page.locator(".grid a")).toHaveCount(5);
    await expect(page.locator(".grid img.loaded")).toHaveCount(5, {
        timeout: 30000,
    });
    if (process.env.CAPTURE)
        await page.screenshot({
            path: "docs/catalogue.png",
            animations: "disabled",
        });
    await page.getByRole("button", { name: "Next product" }).click();
    await page.getByRole("link", { name: "Electronics", exact: true }).click();
    await expect(page.locator(".listing")).toHaveCount(2);
    await page.keyboard.press("/");
    const search = page
        .getByRole("searchbox")
        .or(page.getByLabel("Search products"));
    await expect(search).toBeFocused();
    await search.fill("fjallraven");
    await expect(page.locator(".suggestions mark")).toBeVisible();
    await search.press("Enter");
    await expect(page.locator(".grid a")).toHaveCount(1);
    await page.locator(".grid a").click();
    await expect(page.locator("h1")).toContainText("Fjallraven");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByText("Enquire", { exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog")).not.toBeVisible();
    await page.getByText("Enquire", { exact: true }).click();
    await page.getByLabel("Name", { exact: false }).first().fill("Demo Guest");
    await page.getByLabel("Email").fill("guest@example.test");
    const message =
        "Is this backpack available in navy? Reference " + Date.now();
    await page
        .getByLabel("Message")
        .fill("Is this backpack available in navy?");
    if (process.env.CAPTURE)
        await page.screenshot({
            path: "docs/enquiry.png",
            animations: "disabled",
        });
    await page.getByLabel("Message").fill(message);
    await page.getByText("Send enquiry").click();
    await expect(page.getByText("Thank you!")).toBeVisible();
    const inbox = "http://127.0.0.1:8025/api/v1/";
    const results = await (
        await request.get(
            inbox +
                "search?query=" +
                encodeURIComponent(message.split(" ").pop()),
        )
    ).json();
    expect(results.messages.length).toBe(1);
    const mail = await (
        await request.get(inbox + "message/" + results.messages[0].ID)
    ).json();
    expect(mail.To[0].Address).toBe("sales@forma.test");
    expect(mail.HTML).toContain("Fjallraven");
    expect(mail.HTML).toContain(message);
    expect(external).toEqual([]);
});
