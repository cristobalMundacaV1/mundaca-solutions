import { afterEach, test, expect, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  send.mockReset();
});

async function submit(mailConfigured = true, defaults = false) {
  for (const key of ["RESEND_API_KEY", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL", "SUPABASE_SERVICE_ROLE_KEY"]) {
    vi.stubEnv(key, defaults && key !== "RESEND_API_KEY" ? "" : "test");
  }
  if (!mailConfigured) vi.stubEnv("RESEND_API_KEY", "");
  vi.stubEnv("SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("SUPABASE_LEADS_TABLE", "landing_leads");
  return POST(new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-real-ip": crypto.randomUUID() },
    body: JSON.stringify({
      name: "Test Aurora", email: "test@example.org", company: "Test",
      service: "Necesito orientación", timeline: "Por definir", consent: true,
      message: "Solicitud de prueba",
    }),
  }));
}

test("the reference is issued only for the inserted row, even when the receipt fails", async () => {
  const insert = vi.fn().mockResolvedValue(Response.json([{ id: "12345678-1234-4567-a321-0123456789ab" }]));
  vi.stubGlobal("fetch", insert);
  send.mockResolvedValueOnce({ data: { id: "admin" } }).mockResolvedValueOnce({ error: {} });
  const response = await submit();
  expect(insert).toHaveBeenCalledWith("https://example.invalid/rest/v1/landing_leads?select=id",
    expect.objectContaining({ headers: expect.objectContaining({ Prefer: "return=representation" }) }));
  expect(await response.json()).toEqual({ ok:true, stored:true, notified:true, confirmationAccepted:false, reference:"12345678" });
});

test("an empty result never claims database persistence", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([])));
  send.mockResolvedValue({ data: { id:"accepted" } });
  expect(await (await submit()).json()).toMatchObject({ ok:true, stored:false, reference:null });
});

test("both channels unavailable means no receipt or false confirmation", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unavailable")));
  send.mockResolvedValue({ error:{} });
  expect((await submit()).status).toBe(502);
  expect(send).toHaveBeenCalledTimes(1);
});

test("a missing email key still allows a confirmed Supabase insert", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([{ id: "87654321-1234-4567-a321-0123456789ab" }])));
  expect(await (await submit(false)).json()).toEqual({
    ok: true, stored: true, reference: "87654321", notified: false, confirmationAccepted: false,
  });
  expect(send).not.toHaveBeenCalled();
});

test("absent email credentials and storage never show a successful submission", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 401 })));
  expect((await submit(false)).status).toBe(503);
  expect(send).not.toHaveBeenCalled();
});

test("a Resend key alone routes both emails and replies", async () => {
  send.mockResolvedValue({ data: { id: "accepted" } });
  const response = await submit(true, true);
  expect(await response.json()).toMatchObject({ stored: false, notified: true, confirmationAccepted: true });
  const from = "Mundaca's Solutions <no-reply@mundacasolutions.com>";
  const inbox = "cristobal@mundacasolutions.com";
  expect(send).toHaveBeenNthCalledWith(1, expect.objectContaining({ from, to: inbox, replyTo: "test@example.org" }));
  expect(send).toHaveBeenNthCalledWith(2, expect.objectContaining({ from, to: "test@example.org", replyTo: inbox }));
});
