import { claims, send, readJson } from "./_lib.js";

const TOURS = ["Ladakh", "Rajasthan", "Spiti", "Nepal", "Bhutan", "Kerala", "North-East India", "Not sure yet"];
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" }, { Allow: "POST" });

  let body;
  try { body = await readJson(req); } catch { return send(res, 413, { error: "Too large" }); }

  // Honeypot: bots fill hidden fields, people don't. Pretend success.
  if (body.website) return send(res, 200, { ok: true });

  const name = clean(body.name, 80);
  const email = clean(body.email, 120).toLowerCase();
  const phone = clean(body.phone, 30);
  const digits = phone.replace(/\D/g, "");
  const tour = TOURS.includes(body.tour) ? body.tour : "Not sure yet";

  if (!name) return send(res, 400, { error: "Add your name." });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res, 400, { error: "Check your email address." });
  if (digits.length < 7 || digits.length > 15 || !/^\+?[\d\s().-]+$/.test(phone))
    return send(res, 400, { error: "Add a mobile number with its country code." });

  const now = new Date();
  try {
    const col = await claims();
    // One claim per email. createdAt stays at the first claim, which shows it was made before the deadline.
    await col.updateOne(
      { email },
      {
        $set: { name, email, phone, interests: [tour], source: "Ride into 2027", updatedAt: now },
        $setOnInsert: { createdAt: now },
        $inc: { submissions: 1 },
      },
      { upsert: true },
    );
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error("Claim save failed:", e.message);
    return send(res, 500, { error: "That didn't save. Try again, or call us on +44 7436 828877." });
  }
}
