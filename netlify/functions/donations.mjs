/**
 * Running total for the donation appeal.
 *
 * Adds up the successful naira payments Paystack received during the appeal
 * (dates come from src/data/appeal.json, edited in the CMS). We add up
 * transactions rather than read the Paystack balance, because the balance
 * drops every time Paystack pays out to the bank account.
 *
 * Path on the deployed site: /.netlify/functions/donations
 * Needs: PAYSTACK_SECRET_KEY in Netlify's environment variables.
 * Returns: { raised, count } with raised in naira. No donor details leave
 *          this function.
 */
import appeal from '../../src/data/appeal.json' with { type: 'json' };

const PER_PAGE = 100;
const MAX_PAGES = 50;

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

export default async (req) => {
  if (req.method !== 'GET') return json(405, { message: 'Method not allowed' });
  // Each distinct query string would be cached separately, so refuse them:
  // otherwise anyone could use this address to hammer Paystack.
  if (new URL(req.url).search) return json(400, { message: 'No parameters accepted' });

  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    console.error('PAYSTACK_SECRET_KEY environment variable is not set');
    return json(503, { message: 'Donation total is not configured.' });
  }

  // Appeal dates are whole days in Lagos (UTC+1, no daylight saving).
  const from = new Date(`${appeal.startDate}T00:00:00+01:00`).toISOString();
  const to = new Date(`${appeal.endDate}T23:59:59+01:00`).toISOString();

  try {
    // Keyed by id, so a donation arriving mid-count can't be added twice.
    const amounts = new Map();
    for (let page = 1; ; page++) {
      if (page > MAX_PAGES) throw new Error('Too many transactions to total');
      const query = new URLSearchParams({ status: 'success', from, to, perPage: PER_PAGE, page });
      const res = await fetch(`https://api.paystack.co/transaction?${query}`, {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!res.ok) throw new Error(`Paystack answered ${res.status}`);
      const { data } = await res.json();
      for (const t of data) {
        if (t.status === 'success' && t.currency === 'NGN') amounts.set(t.id, t.amount);
      }
      if (data.length < PER_PAGE) break;
    }

    // The Paystack API reports kobo.
    const kobo = [...amounts.values()].reduce((sum, a) => sum + a, 0);
    return json(200, { raised: Math.floor(kobo / 100), count: amounts.size }, {
      // Ask Paystack at most about once every 2 minutes, however busy the site is.
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=120, stale-while-revalidate=600',
    });
  } catch (err) {
    console.error('Donation total failed:', err);
    return json(502, { message: 'Donation total is temporarily unavailable.' });
  }
};
