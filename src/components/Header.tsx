import { useAuthStore } from '../store/authStore'
import { useDataStore } from '../store/dataStore'
import { Bell, LogOut, Wifi, WifiOff } from 'lucide-react'
import { useState, useEffect } from 'react'
import { ThemeToggle } from './ThemeToggle'
import { NotificationCenter } from './NotificationCenter'

export default function Header() {
  const { user, logout } = useAuthStore()
  const { isConnected, alerts } = useDataStore()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Solo mostrar las últimas 3 alertas críticas
  const recentCriticalAlerts = alerts
    .filter(a => a.alerts?.some((alert: any) => alert.severity === 'critical'))
    .slice(0, 3)
    .length
  
  const totalAlerts = Math.min(alerts.length, 3) // Máximo 3 en el badge

  return (
    <header className="bg-vortix-dark border-b border-gray-800 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div>
          <h1 className="text-2xl font-bold text-white">
            Sistema de Monitoreo Eléctrico
          </h1>
          <p className="text-sm text-gray-400">
            {currentTime.toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })} - {currentTime.toLocaleTimeString('es-ES')}
          </p>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Connection Status */}
          <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
            isConnected ? 'bg-vortix-success/20 text-vortix-success' : 'bg-gray-800 text-gray-400'
          }`}>
            {isConnected ? (
              <>
                <Wifi className="w-4 h-4" />
                <span className="text-sm font-medium">Conectado</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4" />
                <span className="text-sm font-medium">Desconectado</span>
              </>
            )}
          </div>

          {/* Alerts */}
          <button 
            onClick={() => setShowNotifications(true)}
            className="relative p-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Bell className="w-5 h-5 text-gray-400" />
            {totalAlerts > 0 && (
              <span className="absolute -top-1 -right-1 bg-vortix-critical text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                {totalAlerts}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User */}
          <div className="flex items-center space-x-3 pl-4 border-l border-gray-800">
            <div className="text-right">
              <div className="text-sm font-medium text-white">{user?.fullName}</div>
              <div className="text-xs text-gray-400 uppercase">{user?.role}</div>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-vortix-danger transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Notification Center Panel */}
      <NotificationCenter 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </header>
  )
}
