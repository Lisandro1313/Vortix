import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import { useEffect } from 'react'
import { useDataStore } from '../store/dataStore'
import { startEnergyPriceSimulator } from '../store/energyPricingStore'
import { startPowerQualitySimulator } from '../store/powerQualityStore'
import { startCarbonAccountingSimulator } from '../store/carbonAccountingStore'

export default function Layout() {
  const { connect, disconnect } = useDataStore()

  useEffect(() => {
    connect()
    
    // Iniciar simulador de precios de energía
    startEnergyPriceSimulator()
    
    // Iniciar simulador de calidad energética
    startPowerQualitySimulator()
    
    // Iniciar simulador de contabilidad de carbono
    startCarbonAccountingSimulator()
    
    return () => disconnect()
  }, [connect, disconnect])

  return (
    <div className="flex h-screen bg-vortix-darker overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
