import React from 'react';
import { ListItem, ListItemButton, ListItemIcon, ListItemText, Tooltip, Typography } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';

interface SidebarItemProps {
  label: string;
  icon: React.ReactNode;
  path?: string;
  collapsed: boolean;
  onClick?: () => void;
  visible?: boolean;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({ 
  label, 
  icon, 
  path, 
  collapsed, 
  onClick, 
  visible = true 
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = path ? location.pathname === path : false;

  if (!visible) return null;

  const handlePress = () => {
    if (onClick) onClick();
    if (path) navigate(path);
  };

  return (
    <ListItem disablePadding sx={{ display: 'block', mb: 0.8 }}>
      <Tooltip title={collapsed ? label : ''} placement="right" arrow>
        <ListItemButton
          onClick={handlePress}
          sx={{
            minHeight: 46,
            justifyContent: collapsed ? 'center' : 'initial',
            px: 2,
            borderRadius: '12px', // Softer modern pill shape
            backgroundColor: isActive ? 'rgba(200, 16, 46, 0.06)' : 'transparent',
            color: isActive ? '#C8102E' : '#6B7280', // Slate gray for inactive text
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              backgroundColor: isActive ? 'rgba(200, 16, 46, 0.1)' : '#F9FAFB',
              color: isActive ? '#C8102E' : '#111827', // Darkens text on hover
              '& .MuiListItemIcon-root': {
                color: isActive ? '#C8102E' : '#111827',
                transform: 'scale(1.05)', // Subtle dynamic physical pop
              }
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 0,
              mr: collapsed ? 0 : 2,
              justifyContent: 'center',
              color: isActive ? '#C8102E' : '#9CA3AF',
              transition: 'all 0.2s ease-in-out',
              '& svg': {
                fontSize: '1.35rem' // Slightly scaled down for precise aesthetics
              }
            }}
          >
            {icon}
          </ListItemIcon>
          
          {!collapsed && (
            <ListItemText sx={{ my: 0 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.875rem',
                  letterSpacing: '0.1px'
                }}
              >
                {label}
              </Typography>
            </ListItemText>
          )}
        </ListItemButton>
      </Tooltip>
    </ListItem>
  );
};