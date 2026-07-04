import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage  from './pages/LandingPage/LandingPage'
import IntakePage   from './pages/IntakePage/IntakePage'
import ParkingPage  from './pages/ParkingPage/ParkingPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<LandingPage />}  />
        <Route path="/intake"  element={<IntakePage />}   />
        <Route path="/parking" element={<ParkingPage />}  />
      </Routes>
    </BrowserRouter>
  )
}
