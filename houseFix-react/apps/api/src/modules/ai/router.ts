import { Router } from 'express';
import { aiAskRequest } from '@housefix/schema';
import { env } from '../../env.js';
import { validate, getValidated } from '../../utils/validate.js';

const router = Router();

router.post('/ask', validate(aiAskRequest), async (req, res) => {
  const { prompt } = getValidated<{ prompt: string }>(req);
  if (!env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'Gemini no está configurado. Define GEMINI_API_KEY en .env.' });
    return;
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!r.ok) {
      const detail = await r.json().catch(() => ({}));
      res.status(502).json({ error: 'Gemini API falló', status: r.status, detail: detail.error?.message });
      return;
    }
    const data = (await r.json()) as any;
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    res.json({ model: env.GEMINI_MODEL, answer });
  } catch (e: any) {
    res.status(502).json({ error: 'Fallo de red: ' + e.message });
  }
});

export default router;
