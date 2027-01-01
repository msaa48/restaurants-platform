// shg-add: أي حد يضيف نشاط، ويظهر «غير مؤكد» لحد ما يتأكد من صفحة المراجعة. التليفون مابيرجعش للناس
import { createClient } from "npm:@supabase/supabase-js@2";
const CHAT = "https://restaurants-platform.msaa4820021718.workers.dev", ADMIN = "https://msaa48.github.io";
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_, SRK);
const hits = new Map<string, number[]>();
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const latin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
// الحقول الظاهرة: من غير روابط ولا أرقام تليفونات
const bad = (s: string) => /https?:|www\.|\.com|<|>/i.test(s) || /\d(?:[ -]?\d){6,}/.test(latin(s));

Deno.serve(async (req) => {
  const H = { "Access-Control-Allow-Origin": CHAT, "Access-Control-Allow-Headers": "content-type", "Content-Type": "application/json; charset=utf-8" };
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  if (req.method !== "POST" || req.headers.get("origin") !== CHAT) return out({ ok: false }, 403);
  const ip = (req.headers.get("x-forwarded-for") || "?").split(",")[0];
  const now = Date.now(), a = (hits.get(ip) || []).filter((t) => now - t < 600000);
  a.push(now); hits.set(ip, a);
  if (a.length > 60) return out({ ok: false }, 429);
  try {
    const b = JSON.parse((await req.text()).slice(0, 3000));
    const f = (k: string, n: number) => String(b[k] || "").trim().slice(0, n);

    if (b.action === "list") {
      const r = await db.from("shg_public").select("id,name,type,kind,address,items,city,verified").eq("hidden", false).order("id", { ascending: false }).limit(500);
      return out({ ok: !r.error, rows: r.data ?? [] });
    }

    if (b.action === "add") {
      const row = { name: f("name", 60), type: f("type", 20), kind: f("kind", 40), address: f("address", 120), items: f("items", 800), phone: latin(f("phone", 20)) };
      if (row.name.length < 3 || !row.address || !["restaurants", "education", "realestate", "other"].includes(row.type)) return out({ ok: false, why: "missing" }, 400);
      if ([row.name, row.kind, row.address, row.items].some(bad)) return out({ ok: false, why: "links" }, 400);
      if (row.phone && !/^01[0125]\d{8}$/.test(row.phone)) return out({ ok: false, why: "phone" }, 400);
      const ip_hash = await sha(ip + SRK), since = new Date(now - 86400000).toISOString();
      const c = await db.from("shg_public").select("id", { count: "exact", head: true }).eq("ip_hash", ip_hash).gte("created_at", since);
      if (c.error) return out({ ok: false }, 500);
      if ((c.count ?? 0) >= 3) return out({ ok: false, why: "limit" }, 429);
      const r = await db.from("shg_public").insert({ ...row, ip_hash });
      return out({ ok: !r.error }, r.error ? 500 : 200);
    }

    // المراجعة: نفس كلمة سر اللوحة، والتأكد منها عن طريق shg-places
    const p = await fetch(`${URL_}/functions/v1/shg-places`, { method: "POST", headers: { origin: ADMIN }, body: JSON.stringify({ action: "requests", password: String(b.password || "") }) });
    if (!p.ok) return out({ ok: false }, 401);
    if (b.action === "review") {
      const r = await db.from("shg_public").select("id,name,type,kind,address,items,phone,verified,hidden").order("verified").order("id", { ascending: false }).limit(200);
      return out({ ok: !r.error, rows: r.data ?? [] });
    }
    if (b.action === "set") {
      const r = await db.from("shg_public").update({ verified: !!b.verified, hidden: !!b.hidden }).eq("id", Number(b.id));
      return out({ ok: !r.error });
    }
    return out({ ok: false }, 400);
  } catch (e) { console.log(String(e).slice(0, 200)); return out({ ok: false }, 500); }
});
