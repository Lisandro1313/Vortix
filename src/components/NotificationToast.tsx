import toast, { Toaster } from 'react-hot-toast';
import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';

export function NotificationToast() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#0A0E27',
          color: '#fff',
          border: '1px solid rgba(0, 102, 255, 0.3)',
          borderRadius: '16px',
          backdropFilter: 'blur(20px)',
          padding: '16px',
        },
        success: {
          icon: <CheckCircle className="w-5 h-5 text-success" />,
          style: {
            border: '1px solid rgba(0, 255, 136, 0.3)',
          },
        },
        error: {
          icon: <XCircle className="w-5 h-5 text-danger" />,
          style: {
            border: '1px solid rgba(255, 51, 102, 0.3)',
          },
        },
      }}
      // Limitar a máximo 3 notificaciones simultáneas
      gutter={8}
      containerStyle={{
        top: 80,
        maxHeight: '300px',
      }}
    />
  );
}

export const notify = {
  success: (message: string) => {
    // Limitar notificaciones
    const activeToasts = document.querySelectorAll('[role="status"]');
    if (activeToasts.length >= 3) {
      toast.dismiss();
    }
    toast.success(message);
  },
  error: (message: string) => {
    const activeToasts = document.querySelectorAll('[role="status"]');
    if (activeToasts.length >= 3) {
      toast.dismiss();
    }
    toast.error(message);
  },
  warning: (message: string) => {
    const activeToasts = document.querySelectorAll('[role="status"]');
    if (activeToasts.length >= 3) {
      toast.dismiss();
    }
    toast(message, { icon: <AlertTriangle className="w-5 h-5 text-warning" /> });
  },
  info: (message: string) => {
    const activeToasts = document.querySelectorAll('[role="status"]');
    if (activeToasts.length >= 3) {
      toast.dismiss();
    }
    toast(message, { icon: <Info className="w-5 h-5 text-primary" /> });
  },
};
