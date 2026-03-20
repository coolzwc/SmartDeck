import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Catalog } from './pages/Catalog'
import { DeckOverview } from './pages/DeckOverview'
import { MyDecks } from './pages/MyDecks'
import { FavoriteCards } from './pages/FavoriteCards'

const DeckStudy = lazy(() =>
  import('./pages/DeckStudy').then((m) => ({ default: m.DeckStudy }))
)

function StudyFallback() {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
      <p className="text-zinc-500">加载学习页…</p>
    </div>
  )
}

export default function App() {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <HashRouter>
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Catalog />} />
              <Route path="deck/:deckId/overview" element={<DeckOverview />} />
              <Route path="my" element={<MyDecks />} />
              <Route path="favorites" element={<FavoriteCards />} />
              <Route
                path="study/:deckId"
                element={
                  <Suspense fallback={<StudyFallback />}>
                    <DeckStudy />
                  </Suspense>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </div>
      </HashRouter>
    </div>
  )
}
