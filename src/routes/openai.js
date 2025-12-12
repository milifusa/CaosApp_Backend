import { Router } from "express";
import { openai } from "../config/openai.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/prompt", requireAuth, async (req, res) => {
  if (!openai) {
    return res.status(501).json({ error: "OPENAI_API_KEY no está configurada" });
  }

  const { message, system } = req.body || {};
  if (!message) {
    return res.status(400).json({ error: "Falta message" });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        ...(system ? [{ role: "system", content: system }] : []),
        { role: "user", content: message }
      ]
    });

    const reply = completion.choices?.[0]?.message?.content?.trim();
    return res.json({ reply, usage: completion.usage });
  } catch (err) {
    return res.status(500).json({ error: "No se pudo generar la respuesta", details: err.message });
  }
});

export default router;

