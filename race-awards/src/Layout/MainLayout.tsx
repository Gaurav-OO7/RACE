import React, { useEffect, useState } from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { Sidebar } from '../components/Sidebar';
import logo from '../assets/logo.png';

interface MainLayoutProps {
  children: React.ReactNode;
}

interface StoredUser {
  employeeName: string;
  designation: string;
}

const SIDEBAR_WIDTH = 280;

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [userName, setUserName] = useState('');
  const [userInitial, setUserInitial] = useState('');
  const [designation, setDesignation] = useState('');

  useEffect(() => {
    const storedUserRaw = localStorage.getItem('user');
    if (storedUserRaw) {
      try {
        const storedUser: StoredUser = JSON.parse(storedUserRaw);
        setUserName(storedUser.employeeName || '');
        setUserInitial((storedUser.employeeName || '').charAt(0).toUpperCase());
        setDesignation(storedUser.designation || '');
      } catch {
        // Malformed JSON in storage — ignore.
      }
    } else {
      const storedName = localStorage.getItem('employee_name');
      const storedInitial = localStorage.getItem('employee_initial');
      if (storedName) setUserName(storedName);
      if (storedInitial) setUserInitial(storedInitial);
    }
  }, []);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* Clean Decoupled Navigation Component */}
      <Sidebar />

      {/* Content Stream Layer Matrix */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          paddingLeft: `${SIDEBAR_WIDTH}px`,
        }}
      >
        {/* Top Management Tool Bar */}
        <Box
          component="header"
          sx={{
            height: 70,
            bgcolor: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: { xs: 2, md: 4 },
            position: 'sticky',
            top: 0,
            zIndex: 1100,
          }}
        >
          {/* Left-Aligned Logo Identifier
          <Box
            sx={{
              position: 'absolute',
              left: { xs: 16, md: 32 },
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="BSES Corporate Branding Identifier"
              sx={{
                height: 36,
                width: 'auto',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </Box> */}

          {/* Center Panel Vector: Primary Portal Title Focus */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(15, 23, 42, 0.03)',
              px: 3,
              py: 0.75,
              borderRadius: 50,
              border: '1px solid rgba(15, 23, 42, 0.05)',
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 900,
                background: 'linear-gradient(135deg, #0F172A 30%, #C8102E 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontSize: { xs: '0.9rem', sm: '1.1rem' },
                fontFamily: '"Inter", "Segoe UI", sans-serif',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              RACE Award Portal
            </Typography>
          </Box>

          {/* Right-Aligned User Identity Block */}
          <Box
            sx={{
              position: 'absolute',
              right: { xs: 16, md: 32 },
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, flexDirection: 'column', alignItems: 'flex-end', minWidth: 0 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                  color: '#0F172A',
                  lineHeight: 1.2,
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: 200,
                }}
              >
                {userName}
              </Typography>
              {designation && (
                <Typography
                  variant="caption"
                  sx={{
                    color: '#64748B',
                    fontSize: '0.7rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: 200,
                  }}
                >
                  {designation}
                </Typography>
              )}
            </Box>
            <Avatar sx={{ bgcolor: 'primary.main', width: 34, height: 34, fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>
              {userInitial}
            </Avatar>
          </Box>
        </Box>

        {/* Workspace Canvas Insertion Point */}
        <Box component="main" sx={{ flexGrow: 1, position: 'relative', padding: '0px' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};