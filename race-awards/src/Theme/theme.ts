import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#C8102E', // Premium Crimson Branding Identity
      light: '#F33F5A',
      dark: '#8C0B20',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0F172A', // Slate Deep Neutral Title Core
      light: '#334155',
      dark: '#020617',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F8FAFC', // Modern Enterprise Pale Slate Base Canvas
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0F172A',
      secondary: '#475569',
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", -apple-system, sans-serif',
    h3: { fontWeight: 700, letterSpacing: '-0.02.5em', color: '#0F172A', fontSize: '2.25rem' },
    h5: { fontWeight: 600, letterSpacing: '-0.015em', color: '#0F172A' },
    h6: { fontWeight: 600, letterSpacing: '-0.01em', color: '#1E293B', fontSize: '1.125rem' },
    subtitle1: { fontWeight: 500, color: '#475569', letterSpacing: '-0.005em' },
    body1: { fontSize: '0.975rem', lineHeight: 1.6, color: '#334155' },
    body2: { fontSize: '0.875rem', lineHeight: 1.5, color: '#475569' },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
          borderRadius: 12,
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
            borderColor: '#CBD5E1',
          },
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          border: 'none',
          background: 'transparent',
          '&:before': { display: 'none' },
          '&.Mui-expanded': { margin: 0 },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          padding: '0 24px',
          minHeight: 64,
          '&.Mui-expanded': { minHeight: 64 },
          '& .MuiAccordionSummary-content': { margin: '16px 0', '&.Mui-expanded': { margin: '16px 0' } },
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: '0 24px 24px 24px',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            backgroundColor: '#F8FAFC',
            transition: 'all 0.2s ease-in-out',
            '& fieldset': { borderColor: '#E2E8F0' },
            '&:hover fieldset': { borderColor: '#CBD5E1' },
            '&.Mui-focused fieldset': { borderWidth: 2, borderColor: '#C8102E' },
            '&.Mui-focused': { backgroundColor: '#FFFFFF' },
          },
          '& .MuiFormLabel-root': {
            color: '#475569',
            '&.Mui-focused': { color: '#C8102E' },
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          padding: '8px 16px',
          boxShadow: 'none',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': { boxShadow: 'none' },
        },
        // containedPrimary: {
        //   backgroundColor: '#C8102E',
        //   '&:hover': { backgroundColor: '#8C0B20' },
        // },
      },
    },
  },
});