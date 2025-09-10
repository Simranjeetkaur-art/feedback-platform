import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Box,
  Avatar,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Assessment as SurveysIcon,
  Add as CreateIcon,
  Person as UsersIcon,
  PersonAdd as PendingUsersIcon,
  Analytics as AnalyticsIcon,
  Description as ReportsIcon,
  Settings as SettingsIcon,
  Person as ProfileIcon,
  Group as TeamIcon,
  RateReview as ReviewIcon,
  TrendingUp as DevelopmentIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { User } from '../../store/slices/authSlice';

interface SidebarProps {
  user: User | null;
  onItemClick?: () => void;
}

interface MenuItem {
  text: string;
  icon: React.ReactElement;
  path: string;
  roles?: string[];
}

const Sidebar: React.FC<SidebarProps> = ({ user, onItemClick }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuItem[] = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
    },
    {
      text: 'My Surveys',
      icon: <SurveysIcon />,
      path: '/my-surveys',
    },
    {
      text: 'My Reviews',
      icon: <ReviewIcon />,
      path: '/my-reviews',
      roles: ['reviewer', 'manager', 'hr_manager', 'admin'],
    },
    {
      text: 'My Development',
      icon: <DevelopmentIcon />,
      path: '/my-development',
      roles: ['employee', 'reviewer', 'manager'],
    },
    {
      text: 'All Surveys',
      icon: <SurveysIcon />,
      path: '/surveys',
      roles: ['admin', 'hr_manager'],
    },
    {
      text: 'Create Survey',
      icon: <CreateIcon />,
      path: '/create-survey',
      roles: ['admin', 'hr_manager'],
    },
    {
      text: 'Team Management',
      icon: <TeamIcon />,
      path: '/team',
      roles: ['manager', 'hr_manager', 'admin'],
    },
    {
      text: 'Users',
      icon: <UsersIcon />,
      path: '/users',
      roles: ['admin', 'hr_manager'],
    },
    {
      text: 'Pending Users',
      icon: <PendingUsersIcon />,
      path: '/admin/pending-users',
      roles: ['admin', 'hr_manager'],
    },
    {
      text: 'Analytics',
      icon: <AnalyticsIcon />,
      path: '/analytics',
    },
    {
      text: 'Reports',
      icon: <ReportsIcon />,
      path: '/reports',
    },
  ];

  const handleItemClick = (path: string) => {
    navigate(path);
    if (onItemClick) {
      onItemClick();
    }
  };

  const filteredMenuItems = menuItems.filter(item => {
    if (!item.roles) return true;
    return user?.role && item.roles.includes(user.role);
  });

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* User Info */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}
            src={user?.avatar}
          >
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {user?.full_name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.role?.replace('_', ' ').toUpperCase()}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ flexGrow: 1, pt: 1 }}>
        {filteredMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => handleItemClick(item.path)}
              sx={{
                mx: 1,
                borderRadius: 1,
                '&.Mui-selected': {
                  backgroundColor: 'primary.main',
                  color: 'primary.contrastText',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                  },
                  '& .MuiListItemIcon-root': {
                    color: 'primary.contrastText',
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: location.pathname === item.path ? 'primary.contrastText' : 'text.primary',
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider />

      {/* Bottom Menu */}
      <List sx={{ pt: 1 }}>
        <ListItem disablePadding>
          <ListItemButton
            selected={location.pathname === '/profile'}
            onClick={() => handleItemClick('/profile')}
            sx={{
              mx: 1,
              borderRadius: 1,
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
                '& .MuiListItemIcon-root': {
                  color: 'primary.contrastText',
                },
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 40,
                color: location.pathname === '/profile' ? 'primary.contrastText' : 'text.primary',
              }}
            >
              <ProfileIcon />
            </ListItemIcon>
            <ListItemText
              primary="Profile"
              primaryTypographyProps={{
                fontSize: '0.875rem',
                fontWeight: location.pathname === '/profile' ? 600 : 400,
              }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton
            selected={location.pathname === '/settings'}
            onClick={() => handleItemClick('/settings')}
            sx={{
              mx: 1,
              borderRadius: 1,
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
                '& .MuiListItemIcon-root': {
                  color: 'primary.contrastText',
                },
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 40,
                color: location.pathname === '/settings' ? 'primary.contrastText' : 'text.primary',
              }}
            >
              <SettingsIcon />
            </ListItemIcon>
            <ListItemText
              primary="Settings"
              primaryTypographyProps={{
                fontSize: '0.875rem',
                fontWeight: location.pathname === '/settings' ? 600 : 400,
              }}
            />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );
};

export default Sidebar;
