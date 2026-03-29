import Anthropic from '@anthropic-ai/sdk'
import { tickerCountFromMaxWeight } from './playbookSizing.js'

const SYSTEM_PROMPT = `You are an institutional portfolio manager building event-driven playbooks for retail investors. You construct market-neutral stock baskets based on macro event scenarios. Always return valid JSON only, no markdown, no explanation outside the JSON.`

/**
 * @param {number} maxPositionPct
 */
function buildDynamicRules(maxPositionPct) {
  const { cap, minTickers, maxTickers } = tickerCountFromMaxWeight(maxPositionPct)
  const jsonExample = [
    '{',
    '  "edge_explanation": "2-3 sentence plain English explanation of why this playbook makes money if the user is right. Start with You are betting that...",',
    '  "positions": [',
    '    {',
    '      "ticker": "XYZ",',
    '      "direction": "LONG" or "SHORT",',
    '      "weight": 15,',
    '      "rationale": "one sentence",',
    '      "expected_move": "+8%",',
    '      "detail_note": "2-4 sentences: why this ticker vs peers or ETFs; key factor exposures; how it pays off if the user scenario is right"',
    '    }',
    '  ],',
    '  "analogues": [',
    '    {',
    '      "event": "event name",',
    '      "year": 2019,',
    '      "similarity": "one sentence why similar",',
    '      "outcome": "what happened to markets",',
    '      "influence_weight": 7',
    '    }',
    '  ],',
    '  "risk": {',
    '    "expected_return": "7.2%",',
    '    "max_drawdown": "-4.1%",',
    '    "sharpe": "1.4",',
    '    "neutrality_score": "94%"',
    '  }',
    '}',
  ].join('\n')

  const rules =
    '\n\nHard rules for positions:\n' +
    '- Include between ' +
    minTickers +
    ' and ' +
    maxTickers +
    ' distinct US equity tickers (use the higher end when the per-name cap is tight so the basket can still be expressed without violating concentration limits).\n' +
    '- No single position may exceed ' +
    cap +
    '% absolute weight.\n' +
    '- Long leg weights and short leg weights should each sum to approximately 100% of notional (market-neutral overall: long exposure approximately equal to short exposure).\n' +
    '- All tickers must be realistic, liquid US equities relevant to the thesis or event.\n' +
    '- Each position MUST include "detail_note": 2-4 sentences for a drill-down UI (not a duplicate of rationale—go deeper on security selection and scenario payoff).\n' +
    '\n' +
    'Hard rules for analogues:\n' +
    '- Provide exactly 8, 9, 10, 11, or 12 historical analogues (target ~10).\n' +
    '- Each analogue MUST include "influence_weight": an integer from 1-10 indicating how strongly that episode should inform stress-testing and narrative (10 = primary analogue, 1 = peripheral).\n' +
    '- Use a spread of weights (not all the same number) unless truly justified.'

  return (
    'Build a market-neutral playbook. Return JSON with this exact structure:\n' +
    jsonExample +
    rules
  )
}

/**
 * @returns {Anthropic | null}
 */
export function createAnthropicClient() {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) return null

  const baseURL = import.meta.env.DEV
    ? `${window.location.origin}/anthropic-api`
    : 'https://api.anthropic.com'

  return new Anthropic({
    apiKey,
    dangerouslyAllowBrowser: true,
    baseURL,
  })
}

/**
 * @param {string} text
 * @returns {Record<string, unknown>}
 */
export function parsePlaybookJson(text) {
  const trimmed = text.trim()
  try {
    return JSON.parse(trimmed)
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/)
    if (match) {
      try {
        return JSON.parse(match[0])
      } catch {
        /* fall through */
      }
    }
  }
  throw new Error('Could not parse playbook JSON')
}

/**
 * @param {unknown} data
 * @returns {asserts data is import('../types/playbook').PlaybookData}
 */
export function assertPlaybookShape(data) {
  if (!data || typeof data !== 'object') throw new Error('Invalid playbook root')
  const d = /** @type {Record<string, unknown>} */ (data)
  if (typeof d.edge_explanation !== 'string') throw new Error('Missing edge')
  if (!Array.isArray(d.positions)) throw new Error('Missing positions')
  if (!Array.isArray(d.analogues)) throw new Error('Missing analogues')
  if (!d.risk || typeof d.risk !== 'object') throw new Error('Missing risk')
}

/**
 * @param {import('../types/playbook').PlaybookData} playbook
 */
export function normalizePlaybook(playbook) {
  const positions = playbook.positions.map((p) => ({
    ticker: String(p.ticker ?? '').toUpperCase(),
    direction: p.direction === 'SHORT' ? 'SHORT' : 'LONG',
    weight: Number(p.weight) || 0,
    rationale: String(p.rationale ?? ''),
    expected_move: String(p.expected_move ?? ''),
    detail_note: String(p.detail_note ?? '').trim(),
  }))
  const analogues = playbook.analogues.map((a) => ({
    event: String(a.event ?? ''),
    year: Number(a.year) || 0,
    similarity: String(a.similarity ?? ''),
    outcome: String(a.outcome ?? ''),
    influence_weight: Math.min(
      10,
      Math.max(1, Math.round(Number(a.influence_weight) || 5)),
    ),
  }))
  const risk = {
    expected_return: String(playbook.risk?.expected_return ?? '0%'),
    max_drawdown: String(playbook.risk?.max_drawdown ?? '0%'),
    sharpe: String(playbook.risk?.sharpe ?? '0'),
    neutrality_score: String(playbook.risk?.neutrality_score ?? '0%'),
  }
  return {
    edge_explanation: String(playbook.edge_explanation ?? ''),
    positions,
    analogues,
    risk,
  }
}

/**
 * @param {{
 *   model: string
 *   max_tokens: number
 *   system: string
 *   messages: { role: string; content: string }[]
 * }} payload
 */
async function createAnthropicMessage(payload) {
  if (import.meta.env.DEV) {
    const client = createAnthropicClient()
    if (!client) {
      throw new Error('Missing VITE_ANTHROPIC_API_KEY in environment')
    }
    return client.messages.create(payload)
  }

  const res = await fetch('/api/anthropic-messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const text = await res.text()
  if (!res.ok) {
    let errMsg = text.slice(0, 300) || `API error ${res.status}`
    try {
      const j = JSON.parse(text)
      if (j.error?.message) errMsg = j.error.message
      else if (typeof j.error === 'string') errMsg = j.error
    } catch {
      /* keep errMsg */
    }
    throw new Error(errMsg)
  }
  return JSON.parse(text)
}

/**
 * @param {unknown} msg
 */
function extractTextFromMessage(msg) {
  if (!msg || typeof msg !== 'object' || !('content' in msg)) {
    throw new Error('Invalid API response')
  }
  const content = /** @type {{ content?: unknown[] }} */ (msg).content
  if (!Array.isArray(content)) {
    throw new Error('Invalid API response')
  }
  const block = content.find((b) => b.type === 'text')
  if (!block || block.type !== 'text') {
    throw new Error('Empty model response')
  }
  return /** @type {{ text: string }} */ (block).text
}

/**
 * @param {{
 *   eventName: string
 *   probabilityLines: string[]
 *   investment: number
 *   horizon: string
 *   extraUserNotes?: string
 *   maxPositionPct?: number
 * }} params
 */
export async function generateEventPlaybook(params) {
  const maxPct = params.maxPositionPct ?? 20
  const rules = buildDynamicRules(maxPct)

  const user = `Event: ${params.eventName}
User probability inputs:
${params.probabilityLines.join('\n')}
Investment amount: $${params.investment}
Time horizon: ${params.horizon}
${params.extraUserNotes ? `\nAdditional constraints:\n${params.extraUserNotes}` : ''}

${rules}`

  try {
    const msg = await createAnthropicMessage({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: user }],
    })
    const raw = parsePlaybookJson(extractTextFromMessage(msg))
    assertPlaybookShape(raw)
    return normalizePlaybook(/** @type {import('../types/playbook').PlaybookData} */ (raw))
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Playbook generation failed'
    throw new Error(message)
  }
}

/**
 * @param {{
 *   thesis: string
 *   investment: number
 *   horizon: string
 *   extraUserNotes?: string
 *   maxPositionPct?: number
 * }} params
 */
export async function generateThesisPlaybook(params) {
  const maxPct = params.maxPositionPct ?? 20
  const rules = buildDynamicRules(maxPct)

  const user = `The investor thesis (freeform):
${params.thesis}

Investment amount: $${params.investment}
Time horizon: ${params.horizon}
${params.extraUserNotes ? `\nAdditional constraints:\n${params.extraUserNotes}` : ''}

Construct a constraint-based, market-neutral US equity playbook from this thesis. Include historical analogues (8-12) with influence_weight scores to show comparable past regimes even if the match is thematic rather than exact.

${rules}`

  try {
    const msg = await createAnthropicMessage({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: user }],
    })
    const raw = parsePlaybookJson(extractTextFromMessage(msg))
    assertPlaybookShape(raw)
    return normalizePlaybook(/** @type {import('../types/playbook').PlaybookData} */ (raw))
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Playbook generation failed'
    throw new Error(message)
  }
}
