import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Machines from './pages/Machines'
import Alerts from './pages/Alerts'
import Reports from './pages/Reports'
import Users from './pages/Users'
import { Analysis } from './pages/Analysis'
import { EnergyFlexibility } from './pages/EnergyFlexibility'
import PowerQuality from './pages/PowerQuality'
import CarbonAccounting from './pages/CarbonAccounting'
import TechnicianPanel from './pages/TechnicianPanel'
import Layout from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAuthStore } from './store/authStore'
import { NotificationToast } from './components/NotificationToast'
import { motion } from 'framer-motion'

function App() {
  const { isAuthenticated, initialize } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    initialize()
    setLoading(false)
  }, [initialize])

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-vortix-darker via-vortix-dark to-vortix-darker">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div 
            animate={{ 
              textShadow: [
                '0 0 20px rgba(0, 102, 255, 0.5)',
                '0 0 40px rgba(0, 201, 255, 0.8)',
                '0 0 20px rgba(0, 102, 255, 0.5)',
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl font-bold text-vortix-primary mb-4"
          >
            ⚡ VORTIX
          </motion.div>
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-gray-400"
          >
            Inicializando sistema inteligente...
          </motion.div>
        </motion.div>
      </div>
    )
  }

  return (
    <Router>
      <NotificationToast />
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        
        <Route path="/" element={isAuthenticated ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<ProtectedRoute allowedRoles={['admin', 'operator']}><Dashboard /></ProtectedRoute>} />
          <Route path="machines" element={<ProtectedRoute allowedRoles={['admin', 'operator']}><Machines /></ProtectedRoute>} />
          <Route path="alerts" element={<ProtectedRoute allowedRoles={['admin', 'operator']}><Alerts /></ProtectedRoute>} />
          <Route path="reports" element={<ProtectedRoute allowedRoles={['admin', 'operator']}><Reports /></ProtectedRoute>} />
          <Route path="analysis" element={<ProtectedRoute allowedRoles={['admin', 'operator']}><Analysis /></ProtectedRoute>} />
          <Route path="energy-flexibility" element={<ProtectedRoute allowedRoles={['admin']}><EnergyFlexibility /></ProtectedRoute>} />
          <Route path="power-quality" element={<ProtectedRoute allowedRoles={['admin']}><PowerQuality /></ProtectedRoute>} />
          <Route path="carbon-accounting" element={<ProtectedRoute allowedRoles={['admin']}><CarbonAccounting /></ProtectedRoute>} />
          <Route path="technician-panel" element={<ProtectedRoute allowedRoles={['technician']}><TechnicianPanel /></ProtectedRoute>} />
          <Route path="users" element={<ProtectedRoute allowedRoles={['admin']}><Users /></ProtectedRoute>} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
