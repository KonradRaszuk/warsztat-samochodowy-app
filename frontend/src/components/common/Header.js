import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem,
  Box, Drawer, List, ListItem, ListItemText, ListItemIcon, useMediaQuery, useTheme
} from '@mui/material';
import {
  Menu as MenuIcon, Person, Logout, Dashboard, CalendarMonth,
  Build, Home, Star, Settings
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate('/');
  };

  const menuItems = [
    { label: 'Strona główna', path: '/', icon: <Home /> },
    { label: 'Usługi', path: '/services', icon: <Build /> },
    { label: 'Rezerwacja', path: '/booking', icon: <CalendarMonth /> },
    { label: 'Opinie', path: '/reviews', icon: <Star /> },
  ];

  const userMenuItems = isAdmin ? [
    { label: 'Panel admina', path: '/admin', icon: <Dashboard /> },
    { label: 'Ustawienia', path: '/admin/settings', icon: <Settings /> },
  ] : [
    { label: 'Mój profil', path: '/profile', icon: <Person /> },
    { label: 'Moje rezerwacje', path: '/my-bookings', icon: <CalendarMonth /> },
  ];

  return (
    <AppBar position="sticky" component="nav" sx={{ bgcolor: 'background.paper' }}>
      <Toolbar>
        {isMobile && (
          <IconButton edge="start" color="inherit" onClick={() => setDrawerOpen(true)} aria-label="Otwórz menu nawigacji">
            <MenuIcon />
          </IconButton>
        )}

        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{ flexGrow: 1, textDecoration: 'none', color: 'primary.main', fontWeight: 700 }}
        >
          Warsztat Samochodowy
        </Typography>

        {!isMobile && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {menuItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                color="inherit"
                startIcon={item.icon}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        )}

        {isAuthenticated ? (
          <>
            <Button color="inherit" onClick={handleMenuOpen} startIcon={<Person />} aria-label="Menu użytkownika">
              {user?.firstName}
            </Button>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
              {userMenuItems.map((item) => (
                <MenuItem key={item.path} onClick={() => { navigate(item.path); handleMenuClose(); }}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  {item.label}
                </MenuItem>
              ))}
              <MenuItem onClick={handleLogout}>
                <ListItemIcon><Logout /></ListItemIcon>
                Wyloguj
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button component={Link} to="/login" color="inherit">Zaloguj</Button>
            <Button component={Link} to="/register" variant="contained" color="primary">
              Zarejestruj
            </Button>
          </Box>
        )}

        <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <Box sx={{ width: 250 }}>
            <List>
              {menuItems.map((item) => (
                <ListItem
                  button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  onClick={() => setDrawerOpen(false)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
