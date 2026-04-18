import React, { useState } from 'react'
import {
  Box, Drawer, AppBar, Toolbar, Typography, IconButton,
  List, ListItem, ListItemIcon, ListItemText, Divider,
  Avatar, Tooltip, Chip, useTheme
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import MenuOpenIcon from '@mui/icons-material/MenuOpen'
import LogoutIcon from '@mui/icons-material/Logout'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const DRAWER_WIDTH = 260

export default function MainLayout({ children, menuItems, title }) {
  const [open, setOpen] = useState(true)
  const { logout, userProfile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f0f2f5', overflow: 'hidden' }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          background: 'linear-gradient(135deg, #0a1628 0%, #0d2137 60%, #0a3d5c 100%)',
          borderBottom: '1px solid rgba(14,165,233,0.15)'
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          <IconButton color="inherit" edge="start" onClick={() => setOpen(!open)}>
            {open ? <MenuOpenIcon /> : <MenuIcon />}
          </IconButton>

          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{
              width: 34, height: 34, borderRadius: 2,
              bgcolor: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <ReceiptLongIcon sx={{ fontSize: 20 }} />
            </Box>
            <Typography variant="h6" fontWeight="bold" sx={{ display: { xs: 'none', sm: 'block' } }}>
              FacturePro
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Rôle badge */}
          <Chip
            label={userProfile?.role === 'admin' ? 'Administrateur' : 'Comptable'}
            size="small"
            sx={{
              bgcolor: 'rgba(255,255,255,0.15)',
              color: 'white',
              fontWeight: 600,
              display: { xs: 'none', sm: 'flex' }
            }}
          />

          {/* Avatar + nom */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.3), rgba(255,255,255,0.1))',
              border: '2px solid rgba(255,255,255,0.3)',
              fontSize: 14, fontWeight: 'bold'
            }}>
              {(userProfile?.nom || 'U')[0].toUpperCase()}
            </Avatar>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Typography variant="body2" fontWeight="bold" color="white" lineHeight={1.2}>
                {userProfile?.nom || 'Utilisateur'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.7, color: 'white' }}>
                {userProfile?.email}
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Déconnexion">
            <IconButton
              color="inherit"
              onClick={handleLogout}
              sx={{ ml: 1, bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
            >
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="persistent"
        open={open}
        sx={{
          width: open ? DRAWER_WIDTH : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            background: 'linear-gradient(180deg, #0a1628 0%, #0d2137 50%, #0a3d5c 100%)',
            border: 'none',
            boxShadow: '4px 0 24px rgba(0,0,0,0.4)'
          }
        }}
      >
        <Toolbar />
        <Box sx={{ p: 2, mt: 1 }}>
          {/* Profil dans sidebar — cliquable */}
          <Box
            onClick={() => navigate(userProfile?.role === 'admin' ? '/admin/profil' : '/user/profil')}
            sx={{
              p: 2, borderRadius: 3,
              bgcolor: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.15)',
              mb: 2, display: 'flex', alignItems: 'center', gap: 1.5,
              cursor: 'pointer',
              transition: 'all 0.2s',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' }
            }}
          >
            <Avatar sx={{
              width: 42, height: 42,
              bgcolor: 'rgba(255,255,255,0.2)',
              fontWeight: 'bold', fontSize: 16
            }}>
              {(userProfile?.nom || 'U')[0].toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="body2" fontWeight="bold" color="white" noWrap>
                {userProfile?.nom || 'Utilisateur'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                {userProfile?.role === 'admin' ? 'Administrateur' : 'Comptable'} · Voir profil
              </Typography>
            </Box>
          </Box>

          {/* Menu items */}
          <List disablePadding>
            {menuItems.map((item) => (
              <React.Fragment key={item.label}>
                {item.divider && (
                  <Divider sx={{ my: 1.5, borderColor: 'rgba(255,255,255,0.15)' }} />
                )}
                <ListItem
                  button
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    px: 2, py: 1.2,
                    bgcolor: isActive(item.path) ? 'rgba(14,165,233,0.2)' : 'transparent',
                    border: isActive(item.path) ? '1px solid rgba(14,165,233,0.35)' : '1px solid transparent',
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: 'rgba(14,165,233,0.12)',
                      transform: 'translateX(4px)'
                    }
                  }}
                >
                  <ListItemIcon sx={{
                    color: 'white',
                    minWidth: 38
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    sx={{ '& .MuiListItemText-primary': { color: 'white !important', fontSize: 14, fontWeight: isActive(item.path) ? 700 : 500 } }}
                  />
                  {isActive(item.path) && (
                    <Box sx={{
                      width: 6, height: 6, borderRadius: '50%',
                      bgcolor: 'white', ml: 1
                    }} />
                  )}
                </ListItem>
              </React.Fragment>
            ))}
          </List>
        </Box>

        {/* Footer sidebar */}
        <Box sx={{ mt: 'auto', p: 2 }}>
          <Box sx={{
            p: 2, borderRadius: 3,
            bgcolor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
            textAlign: 'center'
          }}>
            <ReceiptLongIcon sx={{ color: 'rgba(255,255,255,0.5)', fontSize: 20, mb: 0.5 }} />
            <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              FacturePro 
            </Typography>
          </Box>
        </Box>
      </Drawer>

      {/* Contenu principal */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          pt: 10,
          minHeight: '100vh',
          bgcolor: '#f0f4f8',
          overflow: 'auto',
          width: open ? `calc(100vw - ${DRAWER_WIDTH}px)` : '100vw',
          transition: 'width 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 1100 }}>
          {children}
        </Box>
      </Box>
    </Box>
  )
}
