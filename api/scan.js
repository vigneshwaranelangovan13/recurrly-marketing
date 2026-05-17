// api/scan.js — Vercel serverless function
// Receives base64-encoded file, runs OpenAI extraction, returns subscriptions JSON.

import OpenAI from 'openai';
import pdf from 'pdf-parse/lib/pdf-parse.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are a subscription detective. Analyze bank/credit card statement text and identify recurring subscription charges (monthly or yearly).

Return ONLY valid JSON in this exact format:
{
  "subscriptions": [
    { "name": "Netflix", "monthly": 649, "category": "streaming" }
  ]
}

Rules:
- Only include recurring charges (monthly, quarterly, yearly). Skip one-time purchases.
- Convert all amounts to a monthly figure in the local currency (INR if Indian statement, USD if US, etc).
- Categories: "streaming" (Netflix, Spotify, Prime), "productivity" (iCloud, Google One, ChatGPT, Notion), "fitness" (Cult, gym), "food" (Swiggy One, Zomato Gold), "news" (NYT, FT), "other".
- If a subscription appears multiple times, list it ONCE with the typical monthly amount.
- Clean up names (e.g. "NETFLIX.COM SUBSCRIPTION" → "Netflix").
- Return at least 1 subscription if any are found. Return empty array if none.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { file: base64, mimetype } = req.body;
    if (!base64) return res.status(400).json({ error: 'No file provided' });

    if (mimetype === 'application/pdf') {
      // PDF — extract text, then send to chat completion
      const buffer = Buffer.from(base64, 'base64');
      const pdfData = await pdf(buffer);
      const text = pdfData.text;

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Find every recurring subscription in this statement:\n\n${text.slice(0, 12000)}` }
        ]
      });

      return res.json(JSON.parse(completion.choices[0].message.content));

    } else if (mimetype.startsWith('image/')) {
      // Image — use vision
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Find every recurring subscription in this image.' },
              { type: 'image_url', image_url: { url: `data:${mimetype};base64,${base64}` } }
            ]
          }
        ]
      });

      return res.json(JSON.parse(completion.choices[0].message.content));

    } else {
      return res.status(400).json({ error: 'Unsupported file type. Use PDF, PNG, or JPG.' });
    }

  } catch (err) {
    console.error('Scan error:', err);
    res.status(500).json({ error: 'Scan failed', detail: err.message });
  }
}

// Vercel — allow larger request bodies (default is 1mb)
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb'
    }
  }
};
