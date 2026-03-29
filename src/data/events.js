/** @typedef {{ id: string; label: string; market: number }} Outcome */

/** @typedef {'BULLISH' | 'BEARISH' | 'NEUTRAL'} Sentiment */

/**
 * @typedef {Object} ProphecyEvent
 * @property {string} id
 * @property {string} title
 * @property {string} category
 * @property {string} description
 * @property {Sentiment} sentiment
 * @property {string} context
 * @property {Outcome[]} outcomes
 */

/** @type {ProphecyEvent[]} */
export const TRENDING_EVENTS = [
  {
    id: 'fed-may-2026',
    title: 'Fed Rate Decision — May 2026',
    category: 'MACRO',
    description:
      'Markets pricing 60% chance of a 25bps cut amid cooling inflation data',
    sentiment: 'NEUTRAL',
    context:
      'The May FOMC lands as inflation cools but labor markets remain tight. Futures embed a dominant path for incremental easing while the committee stresses meeting-by-meeting data dependence. Rate-sensitive assets are priced for a shallow cutting cycle—your playbook isolates convexity if that baseline is wrong.',
    outcomes: [
      { id: 'cut25', label: 'Fed cuts 25bps', market: 60 },
      { id: 'hold', label: 'Fed holds', market: 30 },
      { id: 'cut50', label: 'Fed cuts 50bps', market: 10 },
    ],
  },
  {
    id: 'us-china-tariffs',
    title: 'US-China Tariff Escalation',
    category: 'GEOPOLITICAL',
    description:
      'New 145% tariffs on consumer electronics spark supply chain repositioning',
    sentiment: 'BEARISH',
    context:
      'Cross-border tech hardware faces nonlinear cost shocks as tariff tiers stack on semiconductors and finished goods. Multinationals are repricing supplier maps while equity markets debate earnings duration versus policy cliff risk. The playbook expresses a clean pair-trade around demand elasticity and import exposure.',
    outcomes: [
      { id: 'escalate', label: 'Escalation continues', market: 45 },
      { id: 'deescalate', label: 'Partial rollback / deal', market: 25 },
      { id: 'status', label: 'Frozen / status quo', market: 30 },
    ],
  },
  {
    id: 'mideast-ceasefire',
    title: 'Middle East Ceasefire Talks',
    category: 'GEOPOLITICAL',
    description:
      'Fragile negotiations could swing oil prices ±12% on outcome',
    sentiment: 'BULLISH',
    context:
      'Energy markets are warehousing geopolitical convexity into summer cracks and crude skew. A durable ceasefire could unwind risk premia quickly, while a breakdown reprices inventories and shipping lanes. The structure below keeps beta contained while leaning into your scenario weights.',
    outcomes: [
      { id: 'holds', label: 'Ceasefire holds', market: 35 },
      { id: 'breaks', label: 'Talks collapse', market: 40 },
      { id: 'stale', label: 'Protracted stalemate', market: 25 },
    ],
  },
]

/** @type {ProphecyEvent[]} */
export const EXTENDED_EVENTS = [
  ...TRENDING_EVENTS,
  {
    id: 'nvda-earnings',
    title: 'NVIDIA Data-Center Guidance',
    category: 'EARNINGS',
    description:
      'Hyperscaler capex cadence vs. AI GPU backlog into the July print',
    sentiment: 'NEUTRAL',
    context:
      'The print is less about a single quarter and more about the slope of accelerator demand. Margins and lead times matter as much as revenue beats for how semis and power/utilities co-move.',
    outcomes: [
      { id: 'beat', label: 'Guidance raised', market: 40 },
      { id: 'inline', label: 'Inline / modest', market: 35 },
      { id: 'cut', label: 'Guide down', market: 25 },
    ],
  },
  {
    id: 'ecb-june',
    title: 'ECB Policy Path — June',
    category: 'MACRO',
    description:
      'Euro-area services inflation sticky; swaps price shallow cuts',
    sentiment: 'NEUTRAL',
    context:
      'Lagarde’s framing on services vs. goods disinflation will move EUR crosses and duration-sensitive EU banks. The playbook keeps USD beta hedged while expressing your ECB view.',
    outcomes: [
      { id: 'dovish', label: 'Dovish pivot', market: 30 },
      { id: 'hold', label: 'On hold', market: 50 },
      { id: 'hawk', label: 'Hawkish hold', market: 20 },
    ],
  },
  {
    id: 'japan-ycc',
    title: 'BoJ Yield Curve Control Tweaks',
    category: 'MACRO',
    description:
      'JGB volatility spills into global carry and FX bases',
    sentiment: 'BEARISH',
    context:
      'Even incremental YCC flexibility reprice global carry trades. Real-money flows into hedged international credit can gap on a surprise operational change.',
    outcomes: [
      { id: 'tweak', label: 'Technical tweak', market: 55 },
      { id: 'unch', label: 'No change', market: 30 },
      { id: 'big', label: 'Stepwise exit', market: 15 },
    ],
  },
  {
    id: 'opec-plus',
    title: 'OPEC+ Quota Compliance',
    category: 'MACRO',
    description:
      'Saudi spare capacity narrative vs. voluntary cuts into driving season',
    sentiment: 'BULLISH',
    context:
      'Compliance drift versus discipline shifts the fair value of calendar spreads more than spot alone. Refining margins and tanker rates telegraph physical tightness early.',
    outcomes: [
      { id: 'strict', label: 'Strict compliance', market: 35 },
      { id: 'cheat', label: 'Leakage rises', market: 40 },
      { id: 'surprise', label: 'Surprise extra cut', market: 25 },
    ],
  },
  {
    id: 'us-cpi',
    title: 'US CPI Surprise Risk',
    category: 'MACRO',
    description:
      'Shelter and auto insurance skew headline vs. core dispersion',
    sentiment: 'NEUTRAL',
    context:
      'A single CPI can re-anchor Fed cut pricing across SOFR, ED futures, and growth equities. Neutrality here means isolating the inflation impulse from broad beta.',
    outcomes: [
      { id: 'hot', label: 'Hot print', market: 25 },
      { id: 'inline', label: 'Near consensus', market: 50 },
      { id: 'cool', label: 'Cooling', market: 25 },
    ],
  },
  {
    id: 'btc-etf-flows',
    title: 'Spot BTC ETF Flow Regime',
    category: 'MACRO',
    description:
      'Institutional absorption vs. retail churn into halving sentiment',
    sentiment: 'NEUTRAL',
    context:
      'Flow persistence into ETFs changes the microstructure of dips. The playbook uses liquid proxies with explicit basis and funding awareness.',
    outcomes: [
      { id: 'in', label: 'Sustained inflows', market: 35 },
      { id: 'mixed', label: 'Two-way', market: 45 },
      { id: 'out', label: 'Outflows dominate', market: 20 },
    ],
  },
  {
    id: 'credit-spreads',
    title: 'IG/HY Credit Spread Decompression',
    category: 'MACRO',
    description:
      'Refi walls in 2026–2027 concentrate idiosyncratic tail risk',
    sentiment: 'BEARISH',
    context:
      'Carry is rich until it isn’t—liquidity gaps in off-the-run credit show up first in ETFs and screens. A market-neutral structure isolates spread beta from rates.',
    outcomes: [
      { id: 'tight', label: 'Grinds tighter', market: 30 },
      { id: 'range', label: 'Range-bound', market: 45 },
      { id: 'blow', label: 'Widening shock', market: 25 },
    ],
  },
]

export const ALL_EVENTS_COUNT = EXTENDED_EVENTS.length

export const CREATE_EXAMPLE_THESIS =
  'I think companies that have appointed women to C-suite roles in the last 12 months are undervalued relative to peers'
