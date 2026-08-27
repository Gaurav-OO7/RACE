import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Avatar,
  Typography,
  Divider,
} from '@mui/material';
import {
  Dashboard,
  AddCircleOutlined,
  RateReview,
  Assessment,
  ListAlt,
  PowerSettingsNew,
  People,
} from '@mui/icons-material';
import logo from '../assets/logo.png';

interface PageRight {
  pageName: string;
  pageUrl: string;
}

interface StoredUser {
  userId: number;
  employeeNo: string;
  employeeName: string;
  role: string;
  department: string;
  designation: string;
}

// Icon lookup keyed by the pageUrl the API returns.
const ICON_MAP: Record<string, React.ReactElement> = {
  '/dashboard': <Dashboard />,
  '/new-nomination': <AddCircleOutlined />,
  '/bet-review': <RateReview />,
  '/cbo-review': <RateReview />,
  '/reports': <Assessment />,
  '/user': <People />,
};

// // // Default route added automatically if missing from backend pageRights
// const DEFAULT_USER_ROUTE: PageRight = {
//   pageName: 'User Management',
//   pageUrl: '/user',
// };

const DEFAULT_ICON = <ListAlt />;
const SIDEBAR_WIDTH = 280;

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [userName, setUserName] = useState('');
  const [userInitial, setUserInitial] = useState('');
  const [designation, setDesignation] = useState('');
  const [navItems, setNavItems] = useState<PageRight[]>([]);

  useEffect(() => {
    // Identity setup
    const storedUserRaw = localStorage.getItem('user');
    if (storedUserRaw) {
      try {
        const storedUser: StoredUser = JSON.parse(storedUserRaw);
        setUserName(storedUser.employeeName || '');
        setUserInitial((storedUser.employeeName || '').charAt(0).toUpperCase());
        setDesignation(storedUser.designation || '');
      } catch {
        // Fallthrough on JSON parse error
      }
    } else {
      const storedName = localStorage.getItem('employee_name');
      const storedInitial = localStorage.getItem('employee_initial');
      if (storedName) setUserName(storedName);
      if (storedInitial) setUserInitial(storedInitial);
    }

    // Navigation setup
    const storedRightsRaw = localStorage.getItem('pageRights');
    let rights: PageRight[] = [];

    if (storedRightsRaw) {
      try {
        const parsed = JSON.parse(storedRightsRaw);
        if (Array.isArray(parsed)) rights = parsed;
      } catch {
        rights = [];
      }
    }

    // // Ensure /user route exists in nav items by default
    // const hasUserPage = rights.some((item) => item.pageUrl.toLowerCase() === '/user');
    // if (!hasUserPage) {
    //   rights.push(DEFAULT_USER_ROUTE);
    // }

    setNavItems(rights);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('employee_name');
    localStorage.removeItem('employee_initial');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('pageRights');

    navigate('/');
  };

  return (
    <Box
      component="nav"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        bgcolor: '#FFFFFF',
        borderRight: '1px solid #E2E8F0',
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        zIndex: 1200,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Workspace Branding Header */}
      <Box sx={{ py: 2.5, px: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box
          component="img"
          src={logo}
          alt="Logo"
          sx={{
            height: 40,
            width: 'auto',
            objectFit: 'contain',
            alignSelf: 'flex-start',
          }}
        />
      </Box>

      {/* Primary Navigation Item Area */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', overflowX: 'hidden', pt: 2 }}>
        <List>
          {navItems.map((item) => {
            const isActive = location.pathname.toLowerCase() === item.pageUrl.toLowerCase();
            const icon = ICON_MAP[item.pageUrl.toLowerCase()] || DEFAULT_ICON;

            return (
              <ListItem key={item.pageUrl} disablePadding sx={{ display: 'block', mb: 0.5 }}>
                <Tooltip title="" placement="right" arrow>
                  <ListItemButton
                    onClick={() => navigate(item.pageUrl)}
                    sx={{
                      minHeight: 48,
                      justifyContent: 'initial',
                      px: 2.5,
                      mx: 1.5,
                      borderRadius: 2,
                      color: isActive ? 'primary.main' : 'text.secondary',
                      backgroundColor: isActive ? '#0566c1' : 'transparent',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        backgroundColor: '#0566c1',
                        transform: 'translateX(2px)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: 2,
                        justifyContent: 'center',
                        color: isActive ? '#000000' : 'text.secondary',
                      }}
                    >
                      {icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.pageName.toUpperCase()}
                      sx={{
                        '& .MuiTypography-root': {
                          fontSize: '0.875rem',
                          fontWeight: isActive ? 600 : 500,
                          letterSpacing: '-0.01em',
                        },
                      }}
                    />
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider />

      {/* Fixed Identity Footer */}
      <Box sx={{ p: 2, mt: 'auto' }}>
        <Tooltip title="" placement="right" arrow>
          <Box
            onClick={handleLogout}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              px: 2,
              py: 1.25,
              borderRadius: 2,
              cursor: 'pointer',
              color: 'error.main',
              bgcolor: 'rgba(239, 68, 68, 0.04)',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                bgcolor: '#cf010d',
                transform: 'translateX(2px)',
              },
            }}
          >
            <PowerSettingsNew
              sx={{
                fontSize: '1.2rem',
                color: 'error.main',
                mr: 1.5,
              }}
            />

            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  fontSize: '0.8rem',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                Logout
              </Typography>
            </Box>
          </Box>
        </Tooltip>
      </Box>
    </Box>
  );
};