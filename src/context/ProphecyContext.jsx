/* eslint-disable react-refresh/only-export-components -- context module exports hook + provider */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react'

/** @typedef {import('../data/events').ProphecyEvent} ProphecyEvent */
/** @typedef {import('../types/playbook').PlaybookData} PlaybookData */

/** @typedef {{ id: string; title: string; status: 'ACTIVE' | 'CLOSED'; pnlAbs: number; pnlPct: number; positions: number; horizon: string; created: string; detail?: PlaybookData }} MonitorPlaybook */

const ProphecyContext = createContext(null)

const DEFAULT_HORIZON = '1 Month'
const DEFAULT_AMOUNT = 1000

export function ProphecyProvider({ children }) {
  /** @type {[ProphecyEvent | null, import('react').Dispatch<import('react').SetStateAction<ProphecyEvent | null>>]} */
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [investmentAmount, setInvestmentAmount] = useState(DEFAULT_AMOUNT)
  const [customAmountInput, setCustomAmountInput] = useState('')
  const [timeHorizon, setTimeHorizon] = useState(DEFAULT_HORIZON)
  /** @type {[number[], import('react').Dispatch<import('react').SetStateAction<number[]>>]} */
  const [userProbabilities, setUserProbabilities] = useState([])

  /** @type {[PlaybookData | null, import('react').Dispatch<import('react').SetStateAction<PlaybookData | null>>]} */
  const [playbook, setPlaybook] = useState(null)
  const [playbookLoading, setPlaybookLoading] = useState(false)
  /** @type {[string | null, import('react').Dispatch<import('react').SetStateAction<string | null>>]} */
  const [playbookError, setPlaybookError] = useState(null)

  const [freeformThesis, setFreeformThesis] = useState('')
  const [isFreeformFlow, setIsFreeformFlow] = useState(false)

  /** @type {[MonitorPlaybook[], import('react').Dispatch<import('react').SetStateAction<MonitorPlaybook[]>>]} */
  const [livePlaybooks, setLivePlaybooks] = useState([])

  /** @type {['event' | 'freeform', import('react').Dispatch<import('react').SetStateAction<'event' | 'freeform'>>]} */
  const [playbookMode, setPlaybookMode] = useState('event')
  const [playbookRequestId, setPlaybookRequestId] = useState(0)
  const playbookRequestExtrasRef = useRef({})

  /** Max single-name weight % (5–30). Drives minimum ticker count in prompts. */
  const [maxPositionPct, setMaxPositionPct] = useState(20)

  const startPlaybookGeneration = useCallback((extraNotes = '') => {
    setPlaybookError(null)
    setPlaybook(null)
    setPlaybookLoading(true)
    setPlaybookRequestId((n) => {
      const next = n + 1
      playbookRequestExtrasRef.current[next] = extraNotes
      return next
    })
  }, [])

  const takePlaybookRequestExtra = useCallback((id) => {
    const v = playbookRequestExtrasRef.current[id] ?? ''
    delete playbookRequestExtrasRef.current[id]
    return v
  }, [])

  const resetFlow = useCallback(() => {
    playbookRequestExtrasRef.current = {}
    setSelectedEvent(null)
    setInvestmentAmount(DEFAULT_AMOUNT)
    setCustomAmountInput('')
    setTimeHorizon(DEFAULT_HORIZON)
    setUserProbabilities([])
    setPlaybook(null)
    setPlaybookLoading(false)
    setPlaybookError(null)
    setIsFreeformFlow(false)
    setPlaybookMode('event')
    setPlaybookRequestId(0)
    setMaxPositionPct(20)
  }, [])

  const beginEventFlow = useCallback((event) => {
    setIsFreeformFlow(false)
    setSelectedEvent(event)
    setPlaybook(null)
    setPlaybookError(null)
    const initial = event.outcomes.map((o) => o.market)
    setUserProbabilities(initial)
  }, [])

  const beginFreeformFlow = useCallback(() => {
    setIsFreeformFlow(true)
    setSelectedEvent(null)
    setPlaybook(null)
    setPlaybookError(null)
    setUserProbabilities([])
  }, [])

  const confirmPlaybook = useCallback(
    (data) => {
      if (!data) return
      const eventTitle = selectedEvent?.title ?? 'Custom thesis'
      const id = `pb-${Date.now()}`
      const entry = {
        id,
        title: eventTitle,
        status: 'ACTIVE',
        pnlAbs: 0,
        pnlPct: 0,
        positions: data.positions.length,
        horizon: timeHorizon,
        created: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        detail: data,
      }
      setLivePlaybooks((prev) => [entry, ...prev])
    },
    [selectedEvent, timeHorizon],
  )

  const value = useMemo(
    () => ({
      selectedEvent,
      setSelectedEvent,
      investmentAmount,
      setInvestmentAmount,
      customAmountInput,
      setCustomAmountInput,
      timeHorizon,
      setTimeHorizon,
      userProbabilities,
      setUserProbabilities,
      playbook,
      setPlaybook,
      playbookLoading,
      setPlaybookLoading,
      playbookError,
      setPlaybookError,
      freeformThesis,
      setFreeformThesis,
      isFreeformFlow,
      setIsFreeformFlow,
      livePlaybooks,
      setLivePlaybooks,
      resetFlow,
      beginEventFlow,
      beginFreeformFlow,
      confirmPlaybook,
      playbookMode,
      setPlaybookMode,
      playbookRequestId,
      startPlaybookGeneration,
      takePlaybookRequestExtra,
      maxPositionPct,
      setMaxPositionPct,
    }),
    [
      selectedEvent,
      investmentAmount,
      customAmountInput,
      timeHorizon,
      userProbabilities,
      playbook,
      playbookLoading,
      playbookError,
      freeformThesis,
      isFreeformFlow,
      livePlaybooks,
      resetFlow,
      beginEventFlow,
      beginFreeformFlow,
      confirmPlaybook,
      playbookMode,
      playbookRequestId,
      startPlaybookGeneration,
      takePlaybookRequestExtra,
      maxPositionPct,
    ],
  )

  return (
    <ProphecyContext.Provider value={value}>{children}</ProphecyContext.Provider>
  )
}

export function useProphecy() {
  const ctx = useContext(ProphecyContext)
  if (!ctx) {
    throw new Error('useProphecy must be used within ProphecyProvider')
  }
  return ctx
}
