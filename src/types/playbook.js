/**
 * @typedef {{ ticker: string; direction: 'LONG'|'SHORT'; weight: number; rationale: string; expected_move: string; detail_note?: string }} PlaybookPosition
 * @typedef {{ event: string; year: number; similarity: string; outcome: string; influence_weight: number }} PlaybookAnalogue
 * @typedef {{ expected_return: string; max_drawdown: string; sharpe: string; neutrality_score: string }} PlaybookRisk
 * @typedef {{ edge_explanation: string; positions: PlaybookPosition[]; analogues: PlaybookAnalogue[]; risk: PlaybookRisk }} PlaybookData
 */

export {}
