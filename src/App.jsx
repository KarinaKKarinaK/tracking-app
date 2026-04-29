import { HashRouter, Routes, Route } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import Today from './pages/Today.jsx'
import Meals from './pages/Meals.jsx'
import Weight from './pages/Weight.jsx'
import Sleep from './pages/Sleep.jsx'
import History from './pages/History.jsx'
import Settings from './pages/Settings.jsx'
import Habits from './pages/Habits.jsx'
import Progress from './pages/Progress.jsx'
import Weekly from './pages/Weekly.jsx'

export default function App() {
  return (
    <HashRouter>
      <div className="app-bg" />
      <div className="app-shell">
        <Routes>
          <Route path="/"          element={<Today />}    />
          <Route path="/habits"    element={<Habits />}   />
          <Route path="/meals"     element={<Meals />}    />
          <Route path="/sleep"     element={<Sleep />}    />
          <Route path="/progress"  element={<Progress />} />
          <Route path="/weekly"    element={<Weekly />}   />
          <Route path="/weight"    element={<Weight />}   />
          <Route path="/history"   element={<History />}  />
          <Route path="/settings"  element={<Settings />} />
        </Routes>
        <BottomNav />
      </div>
    </HashRouter>
  )
}
