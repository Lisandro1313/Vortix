import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useWorkOrdersStore } from '../store/workOrdersStore'
import { Users as UsersIcon, Plus, Edit, Trash2, Shield, Mail, Wrench, Clock, CheckCircle2, XCircle } from 'lucide-react'

interface User {
  id: number
  username: string
  fullName: string
  email: string
  role: 'admin' | 'tecnico' | 'supervisor' | 'gerencia'
  active: boolean
  lastLogin?: string
}

const mockUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    fullName: 'Administrador del Sistema',
    email: 'admin@vortix.com',
    role: 'admin',
    active: true,
    lastLogin: new Date().toISOString()
  },
  {
    id: 2,
    username: 'jtecnico',
    fullName: 'Juan Técnico',
    email: 'juan.tecnico@empresa.com',
    role: 'tecnico',
    active: true,
    lastLogin: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 3,
    username: 'msupervisor',
    fullName: 'María Supervisor',
    email: 'maria.supervisor@empresa.com',
    role: 'supervisor',
    active: true,
    lastLogin: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: 4,
    username: 'cgerente',
    fullName: 'Carlos Gerente',
    email: 'carlos.gerente@empresa.com',
    role: 'gerencia',
    active: true,
    lastLogin: new Date(Date.now() - 86400000).toISOString()
  },
]

export default function Users() {
  const { user: currentUser } = useAuthStore()
  const { workOrders } = useWorkOrdersStore()
  const [users] = useState<User[]>(mockUsers)
  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'users' | 'workorders'>('users')

  const roleColors = {
    admin: 'bg-vortix-critical/20 text-vortix-critical border-vortix-critical/30',
    tecnico: 'bg-vortix-primary/20 text-vortix-primary border-vortix-primary/30',
    supervisor: 'bg-vortix-warning/20 text-vortix-warning border-vortix-warning/30',
    gerencia: 'bg-vortix-success/20 text-vortix-success border-vortix-success/30',
  }

  const roleLabels = {
    admin: 'Administrador',
    tecnico: 'Técnico',
    supervisor: 'Supervisor',
    gerencia: 'Gerencia',
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Gestión de Usuarios y Trabajo</h2>
          <p className="text-gray-400">Control de acceso, permisos y órdenes de trabajo</p>
        </div>
        
        {currentUser?.role === 'admin' && activeTab === 'users' && (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nuevo Usuario
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3 font-medium transition-all relative ${
            activeTab === 'users'
              ? 'text-vortix-primary border-b-2 border-vortix-primary'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <UsersIcon className="w-4 h-4" />
            Usuarios
          </div>
        </button>
        <button
          onClick={() => setActiveTab('workorders')}
          className={`px-6 py-3 font-medium transition-all relative ${
            activeTab === 'workorders'
              ? 'text-vortix-primary border-b-2 border-vortix-primary'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Órdenes de Trabajo ({workOrders.length})
          </div>
        </button>
      </div>

      {activeTab === 'users' ? (
        <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Total Usuarios"
          value={users.length.toString()}
          icon={<UsersIcon className="w-5 h-5" />}
          color="primary"
        />
        <StatCard
          title="Administradores"
          value={users.filter(u => u.role === 'admin').length.toString()}
          icon={<Shield className="w-5 h-5" />}
          color="critical"
        />
        <StatCard
          title="Técnicos"
          value={users.filter(u => u.role === 'tecnico').length.toString()}
          icon={<UsersIcon className="w-5 h-5" />}
          color="primary"
        />
        <StatCard
          title="Activos"
          value={users.filter(u => u.active).length.toString()}
          icon={<UsersIcon className="w-5 h-5" />}
          color="success"
        />
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="card-header">
          <span>Lista de Usuarios</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-800">
              <tr className="text-left">
                <th className="pb-3 text-sm font-semibold text-gray-400">Usuario</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Nombre Completo</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Email</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Rol</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Último Acceso</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Estado</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-900/50 transition-colors">
                  <td className="py-4">
                    <div className="font-medium text-white">{user.username}</div>
                  </td>
                  <td className="py-4 text-gray-300">{user.fullName}</td>
                  <td className="py-4">
                    <div className="flex items-center text-gray-300">
                      <Mail className="w-4 h-4 mr-2 text-gray-500" />
                      {user.email}
                    </div>
                  </td>
                  <td className="py-4">
                    <span className={`badge ${roleColors[user.role]}`}>
                      {roleLabels[user.role]}
                    </span>
                  </td>
                  <td className="py-4 text-gray-400 text-sm">
                    {user.lastLogin 
                      ? new Date(user.lastLogin).toLocaleString('es-ES')
                      : 'Nunca'}
                  </td>
                  <td className="py-4">
                    <span className={`badge ${user.active ? 'badge-success' : 'badge-danger'}`}>
                      {user.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="py-4">
                    {currentUser?.role === 'admin' && (
                      <div className="flex items-center gap-2">
                        <button
                          className="p-2 rounded-lg hover:bg-vortix-primary/20 text-vortix-primary transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 rounded-lg hover:bg-vortix-danger/20 text-vortix-danger transition-colors"
                          title="Eliminar"
                          disabled={user.id === 1}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permissions Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <span>Permisos por Rol</span>
            <Shield className="w-5 h-5 text-vortix-primary" />
          </div>
          <div className="space-y-4">
            <PermissionRow
              role="Administrador"
              permissions={['Control total del sistema', 'Gestión de usuarios', 'Configuración avanzada', 'Acceso a todos los reportes']}
              color="critical"
            />
            <PermissionRow
              role="Supervisor"
              permissions={['Monitoreo completo', 'Generación de reportes', 'Gestión de alertas']}
              color="warning"
            />
            <PermissionRow
              role="Técnico"
              permissions={['Monitoreo de máquinas', 'Visualización de alertas', 'Reportes básicos']}
              color="primary"
            />
            <PermissionRow
              role="Gerencia"
              permissions={['Visualización de reportes', 'Dashboard ejecutivo', 'Solo lectura']}
              color="success"
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span>Actividad Reciente</span>
          </div>
          <div className="space-y-3">
            <ActivityItem
              user="Admin"
              action="Creó nuevo usuario"
              time="Hace 2 horas"
            />
            <ActivityItem
              user="Juan Técnico"
              action="Generó reporte mensual"
              time="Hace 3 horas"
            />
            <ActivityItem
              user="María Supervisor"
              action="Resolvió 5 alertas críticas"
              time="Hace 5 horas"
            />
            <ActivityItem
              user="Carlos Gerente"
              action="Exportó datos a Excel"
              time="Hace 1 día"
            />
          </div>
        </div>
      </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Work Orders Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard
              title="Total Órdenes"
              value={workOrders.length.toString()}
              icon={<Wrench className="w-5 h-5" />}
              color="primary"
            />
            <StatCard
              title="Pendientes"
              value={workOrders.filter(wo => wo.status === 'pending').length.toString()}
              icon={<Clock className="w-5 h-5" />}
              color="warning"
            />
            <StatCard
              title="En Progreso"
              value={workOrders.filter(wo => wo.status === 'in-progress').length.toString()}
              icon={<Shield className="w-5 h-5" />}
              color="primary"
            />
            <StatCard
              title="Completadas"
              value={workOrders.filter(wo => wo.status === 'completed').length.toString()}
              icon={<CheckCircle2 className="w-5 h-5" />}
              color="success"
            />
          </div>

          {/* Work Orders Table */}
          <div className="card">
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold text-white">Todas las Órdenes de Trabajo</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Título
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Técnico Asignado
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Prioridad
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Fecha Creación
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {workOrders.map((wo) => (
                    <tr key={wo.id} className="hover:bg-gray-900/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono text-vortix-primary">{wo.id}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-white">{wo.title}</div>
                          <div className="text-xs text-gray-400 mt-1">{wo.description.substring(0, 60)}...</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-300">{wo.assignedTo || 'Sin asignar'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex text-xs px-2 py-1 rounded-full font-medium ${
                          wo.priority === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                          wo.priority === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                          wo.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                          'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}>
                          {wo.priority === 'critical' ? 'Crítica' :
                           wo.priority === 'high' ? 'Alta' :
                           wo.priority === 'medium' ? 'Media' : 'Baja'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex text-xs px-2 py-1 rounded-full font-medium ${
                          wo.status === 'completed' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                          wo.status === 'in-progress' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                          wo.status === 'cancelled' ? 'bg-gray-500/20 text-gray-400 border border-gray-500/30' :
                          'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                        }`}>
                          {wo.status === 'completed' ? 'Completada' :
                           wo.status === 'in-progress' ? 'En Progreso' :
                           wo.status === 'cancelled' ? 'Cancelada' : 'Pendiente'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {new Date(wo.createdAt).toLocaleDateString('es-AR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ title, value, icon, color }: any) {
  const colors = {
    primary: 'bg-vortix-primary/20 border-vortix-primary/30 text-vortix-primary',
    success: 'bg-vortix-success/20 border-vortix-success/30 text-vortix-success',
    warning: 'bg-vortix-warning/20 border-vortix-warning/30 text-vortix-warning',
    critical: 'bg-vortix-critical/20 border-vortix-critical/30 text-vortix-critical',
  }

  return (
    <div className={`${colors[color]} border rounded-lg p-4`}>
      <div className="flex items-center justify-between mb-3">
        {icon}
        <div className="text-3xl font-bold">{value}</div>
      </div>
      <div className="text-sm opacity-80">{title}</div>
    </div>
  )
}

function PermissionRow({ role, permissions, color }: any) {
  const colors = {
    primary: 'text-vortix-primary',
    success: 'text-vortix-success',
    warning: 'text-vortix-warning',
    critical: 'text-vortix-critical',
  }

  return (
    <div className="border-l-2 border-gray-700 pl-4">
      <h4 className={`font-semibold mb-2 ${colors[color]}`}>{role}</h4>
      <ul className="space-y-1">
        {permissions.map((perm: string, i: number) => (
          <li key={i} className="text-sm text-gray-400 flex items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-600 mr-2"></div>
            {perm}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ActivityItem({ user, action, time }: any) {
  return (
    <div className="flex items-start justify-between p-3 bg-gray-900/50 rounded-lg">
      <div>
        <div className="font-medium text-white text-sm">{user}</div>
        <div className="text-xs text-gray-400">{action}</div>
      </div>
      <div className="text-xs text-gray-500">{time}</div>
    </div>
  )
}
