import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProphecyProvider } from './context/ProphecyContext'
import { Layout } from './components/Layout'
import { Discover } from './pages/Discover'
import { EventSetup } from './pages/EventSetup'
import { ProbabilitySliders } from './pages/ProbabilitySliders'
import { PlaybookResults } from './pages/PlaybookResults'
import { Create } from './pages/Create'
import { Monitor } from './pages/Monitor'

export default function App() {
  return (
    <BrowserRouter>
      <ProphecyProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Discover />} />
            <Route path="/event/setup" element={<EventSetup />} />
            <Route path="/event/probabilities" element={<ProbabilitySliders />} />
            <Route path="/playbook/results" element={<PlaybookResults />} />
            <Route path="/create" element={<Create />} />
            <Route path="/monitor" element={<Monitor />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ProphecyProvider>
    </BrowserRouter>
  )
}
