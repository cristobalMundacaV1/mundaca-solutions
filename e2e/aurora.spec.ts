import { test, expect } from "@playwright/test";
import { contactSchema } from "../src/lib/contact-schema";

const pages = ["carbono-zero", "hospiamigo", "innovandotp", "foodies", "historia"];

test("Aurora serves all five journeys and retains the existing routes", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const [i, slug] of pages.entries()) {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText(/Siempre hay una/);
    await page.locator(".discover, #story").nth(i).click();
    await expect(page).toHaveURL(new RegExp(slug + "\\.html$"));
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute("href", "https://mundacasolutions.com/" + slug + ".html");
    expect(sitemap).toContain("/" + slug + ".html");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, img => { img.loading = "eager"; return img.decode(); }));
    });
  }
  for (const path of ["/privacidad", "/terminos", "/api/health", "/contacto", "/productos", "/productos/foodies", "/productos/carbono-zero", "/conocimiento", "/soluciones/software-a-medida"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  expect(errors).toEqual([]);
});

for (const path of ["/", "/foodies.html"]) {
  test(path + " requires consent and keeps the request after an API failure", async ({ page }) => {
    const requests: unknown[] = [];
    await page.route("**/api/contact", route => {
      requests.push(route.request().postDataJSON());
      return route.fulfill(requests.length === 1
        ? { status: 503, json: {message: "Servicio temporalmente ocupado"} }
        : { status: 200, json: {ok: true} });
    });
    await page.goto(path);
    await page.locator(".idea:visible").first().click();
    await page.locator("#message").fill("Necesito ayuda con mi restaurante");
    await page.locator("#request").click();
    await page.locator("#person").fill("Prueba Aurora");
    await page.locator("#address").fill("prueba@example.org");
    const send = page.locator("#contact-step button[type=submit]");
    await send.click();
    await expect(page.locator("#send-error")).toContainText("privacidad");
    expect(requests).toHaveLength(0);
    await page.locator("#consent").check();
    await send.click();
    await expect(page.locator("#send-error")).toContainText("ocupado");
    await expect(page.locator("#finish-step")).toBeHidden();
    await expect(page.locator("#person")).toHaveValue("Prueba Aurora");
    await send.click();
    await expect(page.locator("#finish-step")).toBeVisible();
    expect(requests).toHaveLength(2);
    expect(contactSchema.parse(requests[1]).message).toContain("mi restaurante");
  });
}

test("compact laptop layout keeps the product and form actions in view", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 574 });
  await page.goto("/");
  await expect(page).toHaveTitle("Mundaca’s Solutions");
  await expect(page.locator('link[rel=icon]')).toHaveAttribute("href", "/isotipo.svg");
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.querySelector("#innovando")!.scrollIntoView({behavior:"instant"});
  });
  await expect(page.locator("#innovando .object")).toBeInViewport({ratio: 1});
  await expect(page.locator("#innovando .discover")).toBeInViewport({ratio: 1});
  await page.locator("#contacto .idea").click();
  await page.locator("#message").fill("Consulta desde laptop");
  await page.locator("#request").click();
  await expect(page.locator("#contact-step button[type=submit]")).toBeInViewport({ratio: 1});
});

for (const [width, height] of [[1280, 574], [1366, 650]]) {
  test(`Laptop demos clear the fixed header and keep actions visible at ${width}x${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile);
    await page.setViewportSize({ width, height });
    for (const slug of ["carbono-zero", "innovandotp", "hospiamigo", "foodies"]) {
      await page.goto("/" + slug + ".html#experiencia");
      await page.evaluate(async () => {
        await document.fonts.ready;
        document.querySelector("#experiencia")!.scrollIntoView({ behavior: "instant" });
      });
      const panel = page.locator("#experiencia :is(.workspace,.desk,.device)").first();
      const actions = {
        "carbono-zero": ["#next", "#next", "#next", "#next"],
        foodies: ["#send", "#send", "#send"],
        innovandotp: [".caseBody .pill", ".caseBody .pill", ".caseBody .pill"],
        hospiamigo: ["[data-do=cat0]", ".sheet .pick", "[data-do=from0]", ...Array(3).fill("[data-do=forward]")],
      }[slug]!;
      for (let step = 1; step <= actions.length + 1; step++) {
        if (step > 1) await page.locator(actions[step - 2]).first().click();
        await expect.poll(() => panel.evaluate(el => {
          const rect = el.getBoundingClientRect();
          const nav = document.querySelector("header")!.getBoundingClientRect();
          return Math.min(rect.top - nav.bottom, innerHeight - rect.bottom);
        }), { message: slug + " step " + step }).toBeGreaterThanOrEqual(12);
      }
    }
  });
}
