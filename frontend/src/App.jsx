import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import AddPlayers from './pages/AddPlayers'
import Roster from './pages/Roster'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/addplayers" element={<AddPlayers />} />
        <Route path="/roster" element={<Roster />} />
      </Routes>
    </Router>
  )
}

export default App
