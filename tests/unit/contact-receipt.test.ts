import { afterEach, test, expect, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  send.mockReset();
});

async function submit() {
  for (const key of ["RESEND_API_KEY", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL", "SUPABASE_SERVICE_ROLE_KEY"]) {
    vi.stubEnv(key, "test");
  }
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
