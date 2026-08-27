import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Snackbar,
  Typography,
  Box,
  IconButton,
  Slide,
} from '@mui/material';
import type { SlideProps } from '@mui/material';
import { keyframes } from '@mui/system';
import {
  CheckCircleOutlined as SuccessIcon,
  ErrorOutlined as ErrorIcon,
  InfoOutlined as InfoIcon,
  ReportProblemOutlined as WarningIcon,
  Close as CloseIcon,
} from '@mui/icons-material';

// ==========================================
// TYPES & INTERFACES
// ==========================================
export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastState {
  message: string;
  type?: ToastType;
  duration?: number;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  hideToast: () => void;
}

// ==========================================
// ANIMATIONS
// ==========================================
const pulseGlow = keyframes`
  0% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.05); opacity: 1; }
  100% { transform: scale(1); opacity: 0.8; }
`;

function SlideLeft(props: SlideProps) {
  return <Slide {...props} direction="left" />;
}

// ==========================================
// CONTEXT CREATION
// ==========================================
const ToastContext = createContext<ToastContextType | undefined>(undefined);

// ==========================================
// GLOBAL TOAST PROVIDER COMPONENT
// ==========================================
export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    message: '',
    type: 'info',
    duration: 5000,
  });

  const showToast = (message: string, type: ToastType = 'info', duration = 5000) => {
    setToast({ message, type, duration });
    setOpen(true);
  };

  const hideToast = () => {
    setOpen(false);
  };

  const getTypeStyles = (type: ToastType = 'info') => {
    switch (type) {
      case 'success':
        return {
          icon: <SuccessIcon sx={{ color: '#10B981', fontSize: 22 }} />,
          borderColor: 'rgba(16, 185, 129, 0.45)',
          glowColor: 'rgba(16, 185, 129, 0.25)',
        };
      case 'error':
        return {
          icon: <ErrorIcon sx={{ color: '#EF4444', fontSize: 22 }} />,
          borderColor: 'rgba(239, 68, 68, 0.45)',
          glowColor: 'rgba(239, 68, 68, 0.25)',
        };
      case 'warning':
        return {
          icon: <WarningIcon sx={{ color: '#F59E0B', fontSize: 22 }} />,
          borderColor: 'rgba(245, 158, 11, 0.45)',
          glowColor: 'rgba(245, 158, 11, 0.25)',
        };
      case 'info':
      default:
        return {
          icon: <InfoIcon sx={{ color: '#FFD700', fontSize: 22 }} />,
          borderColor: 'rgba(255, 215, 0, 0.45)',
          glowColor: 'rgba(255, 215, 0, 0.25)',
        };
    }
  };

  const currentTheme = getTypeStyles(toast.type);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}

      <Snackbar
        open={open}
        autoHideDuration={toast.duration}
        onClose={hideToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        // TransitionComponent={Slide}
        // TransitionProps={{ direction: 'left' } as any}
        sx={{ mt: 3, mr: 1 }}
      >
        <Box
          role="alert"
          aria-live="assertive"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            minWidth: '320px',
            maxWidth: '460px',
            px: 2.5,
            py: 1.8,
            borderRadius: '16px',
            background: 'rgba(26, 11, 46, 0.88)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: `1px solid ${currentTheme.borderColor}`,
            boxShadow: `0 12px 35px rgba(0, 0, 0, 0.5), 0 0 20px ${currentTheme.glowColor}`,
            color: '#FFFFFF',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {/* Animated Severity Icon */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: `${pulseGlow} 2s ease-in-out infinite`,
            }}
          >
            {currentTheme.icon}
          </Box>

          {/* Toast Message Body */}
          <Typography
            variant="body2"
            sx={{
              flexGrow: 1,
              fontWeight: 500,
              fontSize: '0.875rem',
              color: 'rgba(255, 255, 255, 0.92)',
              lineHeight: 1.45,
            }}
          >
            {toast.message}
          </Typography>

          {/* Close Action */}
          <IconButton
            size="small"
            aria-label="Close notification"
            onClick={hideToast}
            sx={{
              color: 'rgba(255, 255, 255, 0.5)',
              '&:hover': {
                color: '#FFD700',
                background: 'rgba(255, 255, 255, 0.08)',
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Snackbar>
    </ToastContext.Provider>
  );
};

// ==========================================
// CUSTOM HOOK
// ==========================================
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a <ToastProvider>');
  }
  return context;
};