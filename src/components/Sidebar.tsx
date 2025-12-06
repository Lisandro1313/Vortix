import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Cpu, 
  AlertTriangle, 
  FileText, 
  Users, 
  Settings,
  Zap,
  TrendingUp,
  DollarSign,
  Activity,
  Leaf,
  Wrench
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

interface NavItem {
  name: string;
  to: string;
  icon: any;
  badge?: string;
  roles?: ('admin' | 'technician' | 'operator')[];
}

const navigation: NavItem[] = [
  { name: 'Dashboard', to: '/', icon: LayoutDashboard, roles: ['admin', 'operator'] },
  { name: 'Máquinas', to: '/machines', icon: Cpu, roles: ['admin', 'operator'] },
  { name: 'Alertas', to: '/alerts', icon: AlertTriangle, roles: ['admin', 'operator'] },
  { name: 'Reportes', to: '/reports', icon: FileText, roles: ['admin', 'operator'] },
  { name: 'Análisis', to: '/analysis', icon: TrendingUp, roles: ['admin', 'operator'] },
  { name: 'Flexibilidad', to: '/energy-flexibility', icon: DollarSign, roles: ['admin'] },
  { name: 'Calidad Energética', to: '/power-quality', icon: Activity, roles: ['admin'] },
  { name: 'Carbono', to: '/carbon-accounting', icon: Leaf, roles: ['admin'] },
  { name: 'Panel Técnico', to: '/technician-panel', icon: Wrench, roles: ['technician'] },
  { name: 'Usuarios', to: '/users', icon: Users, roles: ['admin'] },
]

export default function Sidebar() {
  const { user } = useAuthStore();
  return (
    <div className="w-64 bg-vortix-dark border-r border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-vortix-primary to-vortix-secondary rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">VORTIX</div>
            <div className="text-xs text-gray-400">Sistema Industrial</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navigation
          .filter(item => !item.roles || item.roles.includes(user?.role || 'operator'))
          .map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all relative ${
                isActive
                  ? 'bg-vortix-primary text-white shadow-lg glow-primary'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
            {item.badge && (
              <span className="absolute right-2 top-2 bg-gradient-to-r from-warning to-danger text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <button className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-all w-full">
          <Settings className="w-5 h-5" />
          <span className="font-medium">Configuración</span>
        </button>
      </div>
    </div>
  )
}
