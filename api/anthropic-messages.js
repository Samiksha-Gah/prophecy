/**
 * Vercel serverless: proxies Anthropic Messages API so the browser never calls
 * api.anthropic.com directly (CORS) and the key stays server-side.
 *
 * Set `ANTHROPIC_API_KEY` in Vercel → Project → Settings → Environment Variables.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({
      error: { message: 'Server missing ANTHROPIC_API_KEY. Add it in Vercel env.' },
    })
  }

  let payload
  try {
    payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    return res.status(400).json({ error: { message: 'Invalid JSON body' } })
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(payload),
    })

    const text = await r.text()
    res.status(r.status)
    res.setHeader('Content-Type', 'application/json')
    return res.send(text)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Proxy error'
    return res.status(502).json({ error: { message: msg } })
  }
}
