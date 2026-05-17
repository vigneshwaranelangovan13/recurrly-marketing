// api/waitlist.js — Vercel serverless function
// Receives form submission, forwards to Google Sheets webhook, returns coupon code.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, subscriptionCount, monthlySpend, annualSpend, personality } = req.body;

    if (!name || !email) return res.status(400).json({ error: 'Name and email required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Invalid email' });

    const couponCode = generateCouponCode();

    if (process.env.GOOGLE_SHEETS_WEBHOOK_URL) {
      try {
        await fetch(process.env.GOOGLE_SHEETS_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            name,
            email,
            subscriptionCount,
            monthlySpend,
            annualSpend,
            personality,
            couponCode
          })
        });
      } catch (sheetErr) {
        console.error('Sheets webhook failed:', sheetErr);
        // Don't fail the request — log so we can recover later from Vercel logs
        console.log('LOST_SIGNUP:', JSON.stringify({ name, email, couponCode }));
      }
    } else {
      console.warn('GOOGLE_SHEETS_WEBHOOK_URL not set — logging signup to console');
      console.log('SIGNUP:', JSON.stringify({ name, email, couponCode }));
    }

    res.json({ ok: true, couponCode });

  } catch (err) {
    console.error('Waitlist error:', err);
    res.status(500).json({ error: 'Submission failed' });
  }
}

function generateCouponCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'VIKI-';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  code += '-';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}
