import React, { useState } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Badge, Box, Avatar, Menu, MenuItem, ListItemIcon } from '@mui/material';
import { NotificationsOutlined, LogoutOutlined, AccountCircleOutlined } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

export const Topbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Dashboard Overview';
    if (path.includes('new-nomination')) return 'Select Award Category';
    if (path.includes('forms/star')) return 'Star Award Nomination Form';
    if (path.includes('forms/people')) return 'People Excellence Nomination Form';
    if (path.includes('forms/ace')) return 'ACE Award Nomination Form';
    if (path.includes('forms/dream-team')) return 'Dream Team Nomination Form';
    if (path.includes('forms/sheroes')) return 'Sheroes Award Nomination Form';
    return 'RACE Portal';
  };

  return (
    <AppBar 
      position="fixed" 
      sx={{ 
        zIndex: (theme) => theme.zIndex.drawer + 1, 
        backgroundColor: '#FFFFFF', 
        borderBottom: '1px solid #F3F4F6', 
        boxShadow: '0 2px 12px 0 rgba(0, 0, 0, 0.02)' // Ultra-subtle header drop shadow
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
        {/* Dynamic Section Title */}
        <Typography 
          variant="h6" 
          sx={{ 
            color: '#111827', 
            fontWeight: 700,
            fontSize: '1.15rem',
            letterSpacing: '-0.2px'
          }}
        >
          {getPageTitle()}
        </Typography>


        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          {/* Notifications Button */}
          {/* <IconButton 
            sx={{ 
              backgroundColor: '#F9FAFB', 
              border: '1px solid #F3F4F6',
              '&:hover': { backgroundColor: '#F3F4F6' } 
            }}
          >
            <Badge 
              badgeContent={3} 
              sx={{
                '& .MuiBadge-badge': {
                  backgroundColor: '#C8102E',
                  color: '#FFF'
                }
              }}
            >
              <NotificationsOutlined sx={{ color: '#4B5563', fontSize: '1.4rem' }} />
            </Badge>
          </IconButton> */} 
          
          {/* User Meta Trigger */}
          <Box 
            onClick={(e) => setAnchorEl(e.currentTarget)} 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1.2, 
              cursor: 'pointer',
              p: 0.5,
              pr: { sm: 1.5 },
              borderRadius: '24px',
              transition: 'background-color 0.2s ease',
              '&:hover': { backgroundColor: '#F9FAFB' }
            }}
          >
            <Avatar 
              sx={{ 
                background: 'linear-gradient(45deg, #C8102E, #E03A3E)', // Soft matching theme gradient
                width: 36, 
                height: 36,
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              AD
            </Avatar>
            <Typography 
              variant="body2" 
              sx={{ 
                color: '#374151', 
                fontWeight: 600, 
                display: { xs: 'none', sm: 'block' },
                fontSize: '0.875rem'
              }}
            >
              Alex Danvers
            </Typography>
          </Box>
        </Box>

        {/* Modern Dropdown Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{
            paper: {
              elevation: 0,
              sx: {
                mt: 1.5,
                overflow: 'visible',
                filter: 'drop-shadow(0px 5px 15px rgba(0,0,0,0.08))',
                border: '1px solid #F3F4F6',
                borderRadius: '12px',
                minWidth: 160,
                p: 0.5,
                '& .MuiMenuItem-root': {
                  borderRadius: '8px',
                  py: 1,
                  px: 1.5,
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: '#4B5563',
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    backgroundColor: '#F9FAFB',
                    color: '#111827',
                    '& .MuiListItemIcon-root': { color: '#111827' }
                  }
                }
              }
            }
          }}
        >
          <MenuItem onClick={() => setAnchorEl(null)}>
            <ListItemIcon sx={{ color: '#9CA3AF', minWidth: '32px' }}>
              <AccountCircleOutlined fontSize="small" />
            </ListItemIcon> 
            Profile
          </MenuItem>
          <MenuItem 
            onClick={() => {
              setAnchorEl(null);
              navigate('/');
            }}
            sx={{ '&:hover': { color: '#C8102E !important', '& .MuiListItemIcon-root': { color: '#C8102E !important' } } }}
          >
            <ListItemIcon sx={{ color: '#9CA3AF', minWidth: '32px' }}>
              <LogoutOutlined fontSize="small" />
            </ListItemIcon> 
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};