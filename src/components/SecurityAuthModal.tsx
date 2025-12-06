import { useState } from 'react';
import { Lock, Fingerprint, Shield, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface SecurityAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthorize: () => void;
  action: string;
  description: string;
  criticalityLevel: 'low' | 'medium' | 'high' | 'critical';
}

export function SecurityAuthModal({
  isOpen,
  onClose,
  onAuthorize,
  action,
  description,
  criticalityLevel
}: SecurityAuthModalProps) {
  const [authMethod, setAuthMethod] = useState<'pin' | 'biometric'>('pin');
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleAuthorize = async () => {
    setIsVerifying(true);
    
    // Simular verificación
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (authMethod === 'pin') {
      // PIN correcto: 1234
      if (pin === '1234') {
        toast.success('✅ Autorización concedida', {
          icon: '🔓',
          duration: 2000
        });
        setIsVerifying(false);
        onAuthorize();
        handleClose();
      } else {
        toast.error('❌ PIN incorrecto', {
          duration: 3000
        });
        setIsVerifying(false);
        setPin('');
      }
    } else {
      // Biométrico siempre exitoso en demo
      toast.success('✅ Huella digital verificada', {
        icon: '👆',
        duration: 2000
      });
      setIsVerifying(false);
      onAuthorize();
      handleClose();
    }
  };

  const handleClose = () => {
    setPin('');
    setAuthMethod('pin');
    setIsVerifying(false);
    onClose();
  };

  const getCriticalityColor = () => {
    switch (criticalityLevel) {
      case 'critical': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-orange-600';
      case 'medium': return 'from-yellow-500 to-yellow-600';
      default: return 'from-blue-500 to-blue-600';
    }
  };

  const getCriticalityLabel = () => {
    switch (criticalityLevel) {
      case 'critical': return '🔴 CRÍTICO';
      case 'high': return '🟠 ALTO';
      case 'medium': return '🟡 MEDIO';
      default: return '🔵 BAJO';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden"
          >
            {/* Header con gradiente según criticidad */}
            <div className={`p-6 bg-gradient-to-r ${getCriticalityColor()}`}>
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-8 h-8 text-white" />
                <div>
                  <h2 className="text-xl font-bold text-white">Autorización Requerida</h2>
                  <div className="text-sm text-white/80">
                    Nivel de Riesgo: {getCriticalityLabel()}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6">
              {/* Descripción de la acción */}
              <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-yellow-400 mb-1">
                      Acción a Autorizar:
                    </div>
                    <div className="text-sm text-white font-medium mb-1">{action}</div>
                    <div className="text-xs text-gray-400">{description}</div>
                  </div>
                </div>
              </div>

              {/* Selector de método de autenticación */}
              <div className="mb-6">
                <div className="text-sm font-semibold text-gray-300 mb-3">
                  Método de Autenticación:
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setAuthMethod('pin')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      authMethod === 'pin'
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-gray-600 bg-gray-800 hover:border-gray-500'
                    }`}
                  >
                    <Lock className={`w-6 h-6 mx-auto mb-2 ${
                      authMethod === 'pin' ? 'text-blue-400' : 'text-gray-400'
                    }`} />
                    <div className="text-xs font-medium text-white">PIN</div>
                  </button>

                  <button
                    onClick={() => setAuthMethod('biometric')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      authMethod === 'biometric'
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-gray-600 bg-gray-800 hover:border-gray-500'
                    }`}
                  >
                    <Fingerprint className={`w-6 h-6 mx-auto mb-2 ${
                      authMethod === 'biometric' ? 'text-green-400' : 'text-gray-400'
                    }`} />
                    <div className="text-xs font-medium text-white">Biométrico</div>
                  </button>
                </div>
              </div>

              {/* Input según método seleccionado */}
              {authMethod === 'pin' ? (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Ingrese PIN de Seguridad:
                  </label>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••"
                    maxLength={4}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white text-center text-2xl tracking-widest focus:outline-none focus:border-blue-500"
                    autoFocus
                    disabled={isVerifying}
                  />
                  <div className="text-xs text-gray-500 mt-2 text-center">
                    Demo: PIN correcto es <span className="font-mono font-bold text-gray-400">1234</span>
                  </div>
                </div>
              ) : (
                <div className="mb-6">
                  <div className="p-8 bg-gradient-to-br from-green-500/10 to-green-600/5 border-2 border-green-500/30 rounded-xl">
                    <motion.div
                      animate={isVerifying ? {
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, -5, 0]
                      } : {}}
                      transition={{ duration: 0.5, repeat: isVerifying ? Infinity : 0 }}
                      className="flex flex-col items-center"
                    >
                      <Fingerprint className="w-20 h-20 text-green-400 mb-3" />
                      <div className="text-sm font-semibold text-green-400">
                        {isVerifying ? 'Verificando huella...' : 'Coloque su dedo en el lector'}
                      </div>
                      {!isVerifying && (
                        <div className="text-xs text-gray-500 mt-1">
                          Click en "Autorizar" para simular lectura
                        </div>
                      )}
                    </motion.div>
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex gap-3">
                <button
                  onClick={handleClose}
                  disabled={isVerifying}
                  className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancelar
                </button>
                <button
                  onClick={handleAuthorize}
                  disabled={isVerifying || (authMethod === 'pin' && pin.length !== 4)}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                      />
                      Verificando...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Autorizar
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
