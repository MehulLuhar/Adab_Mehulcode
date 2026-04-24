import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Navigate, Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem, 
  ListItemButton, ListItemIcon, ListItemText, IconButton, 
  Avatar, Badge, Tooltip, Divider, useTheme, Paper, InputBase,
  Menu, MenuItem, Dialog, DialogContent, Grow, ListSubheader,
  Collapse, CircularProgress
} from '@mui/material';

import { NAVIGATION_MODULES, GROUPS, Icons } from './constants.tsx';
import { useAuth } from './hooks/useAuth.ts';
import { useUI } from './hooks/useUI.ts';
import { useUser } from './hooks/useUser.ts';
import { useCurrency } from './hooks/useCurrency.ts';
import { ThemeStyle } from './slices/uiSlice.ts';
import { useAppDispatch, useAppSelector } from './hooks/useRedux.ts';
import { fetchAdminProfile } from './slices/adminProfileSlice.ts';

// Compact Dimensions
const DRAWER_WIDTH = 240;
const COLLAPSED_WIDTH = 80;
const HEADER_HEIGHT = 60;
const API_BASE_URL = 'https://adab-server-tp-1.onrender.com';

/**
 * Helper to resolve admin profile images from various formats:
 * 1. Full URLs
 * 2. Data URLs (Base64)
 * 3. Node.js Buffers (from Postgres bytea)
 * 4. File paths
 */
const resolveAdminImage = (img: any) => {
  if (!img || img === "" || img === "{}") return '';
  
  // Handle standard URL or already encoded Base64
  if (typeof img === 'string') {
    if (img.startsWith('http') || img.startsWith('data:')) return img;
    
    // Handle Postgres Hex format (starts with \x)
    if (img.startsWith('\\x')) {
      const hex = img.substring(2);
      const bytes = new Uint8Array(hex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
      const base64 = btoa(String.fromCharCode(...bytes));
      return `data:image/png;base64,${base64}`;
    }

    // Fallback for relative paths
    const cleanPath = img.startsWith('/') ? img.substring(1) : img;
    return cleanPath.startsWith('uploads/') ? `${API_BASE_URL}/${cleanPath}` : `${API_BASE_URL}/uploads/${cleanPath}`;
  }
  
  // Handle Node.js Buffer object { type: 'Buffer', data: [...] }
  if (img.type === 'Buffer' && Array.isArray(img.data)) {
    const bytes = new Uint8Array(img.data);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return `data:image/png;base64,${btoa(binary)}`;
  }

  return '';
};

// Views
import Authentication from './views/Authentication.tsx';
import DashboardPage from './features/dashboard/DashboardPage.tsx';
import ShopManagement from './views/ShopManagement.tsx';
import ProductManagement from './views/ProductManagement.tsx';
import ProductDetailViewPage from './features/product-management/ProductDetailViewPage.tsx';
import ProductDimensions from './views/ProductDimensions.tsx';
import CustomerManagement from './views/CustomerManagement.tsx';
import FeedbackManagement from './views/FeedbackManagement.tsx';
import PushNotificationManagement from './views/PushNotificationManagement.tsx';
import WebsiteManagement from './views/WebsiteManagement.tsx';
import ApplicationContentManagement from './views/ApplicationContentManagement.tsx';
import SalesReports from './views/SalesReports.tsx';
import UserRolesManagement from './views/UserRolesManagement.tsx';
import ErrorManagement from './features/error-management/ErrorDashboard.tsx';
import UserProfile from './views/UserProfile.tsx';
import ContactUs from './views/ContactUs.tsx';
import AuditLogs from './views/AuditLogs.tsx';
import SystemSettings from './views/SystemSettings.tsx';
import BackupRecovery from './views/BackupRecovery.tsx';
import SubcategoryDetailPage from './features/product-management/SubcategoryDetailPage.tsx';

// Custom Palette Icon for Theme Switcher
const PaletteIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>
);

const Sidebar = () => {
  const { sidebarCollapsed, toggleSidebar } = useUI();
  const location = useLocation();
  const theme = useTheme();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: sidebarCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: sidebarCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: '#0B1220', // Standard Obsidian
          color: 'white',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          transition: theme.transitions.create(['width', 'background-color'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Brand Section */}
      <Box sx={{ height: HEADER_HEIGHT, display: 'flex', alignItems: 'center', px: 3, gap: 2, flexShrink: 0 }}>
        <Box 
          sx={{ 
            width: 32, height: 32, 
            background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)', 
            borderRadius: 1.5, 
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            fontWeight: 900, fontSize: 18, color: 'white',
            boxShadow: '0 4px 12px rgba(37,99,235,0.3)'
          }}
        >
          A
        </Box>
        {!sidebarCollapsed && (
            <div className="animate-in fade-in duration-300">
                <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: -0.5, lineHeight: 1 }}>ADAB ADMIN</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: 9, letterSpacing: 0.5, fontWeight: 600 }}>ENTERPRISE</Typography>
            </div>
        )}
      </Box>
      
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 1 }} />
      
      {/* Navigation List */}
      <List 
        sx={{ 
            px: 1.5, 
            flexGrow: 1, 
            overflowY: 'auto', 
            '&::-webkit-scrollbar': { width: 4 }, 
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.1)', borderRadius: 2 } 
        }}
      >
        {GROUPS.map((group) => {
            const groupModules = NAVIGATION_MODULES.filter(m => m.group === group.id);
            if (groupModules.length === 0) return null;

            return (
                <Box key={group.id} sx={{ mb: sidebarCollapsed ? 1.5 : 1 }}>
                    {groupModules.map((module) => {
                        const IconComp = Icons[module.icon as keyof typeof Icons] || Icons.Dashboard;
                        const isActive = location.pathname === module.path;

                        return (
                            <ListItem key={module.id} disablePadding sx={{ display: 'block', mb: 0.25 }}>
                                <Tooltip title={sidebarCollapsed ? module.label : ""} placement="right" arrow>
                                    <ListItemButton
                                        component={NavLink}
                                        to={module.path}
                                        sx={{
                                            minHeight: 40, 
                                            justifyContent: sidebarCollapsed ? 'center' : 'initial',
                                            px: 1.5,
                                            borderRadius: 1.5,
                                            bgcolor: isActive ? 'primary.main' : 'transparent',
                                            color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            '&:hover': { 
                                                bgcolor: isActive ? 'primary.main' : 'rgba(255,255,255,0.06)',
                                                color: 'white'
                                            },
                                        }}
                                    >
                                        {isActive && (
                                            <Box 
                                                sx={{ 
                                                    position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, 
                                                    bgcolor: 'white', borderRadius: '0 2px 2px 0',
                                                    boxShadow: '0 0 8px rgba(255,255,255,0.5)' 
                                                }} 
                                            />
                                        )}
                                        
                                        <ListItemIcon 
                                            sx={{ 
                                                minWidth: 0, 
                                                mr: sidebarCollapsed ? 0 : 1.5, 
                                                justifyContent: 'center', 
                                                color: 'inherit' 
                                            }}
                                        >
                                            <IconComp style={{ width: 18, height: 18 }} />
                                        </ListItemIcon>
                                        
                                        {!sidebarCollapsed && (
                                            <ListItemText 
                                                primary={module.label} 
                                                primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500 }} 
                                            />
                                        )}
                                    </ListItemButton>
                                </Tooltip>
                            </ListItem>
                        );
                    })}
                </Box>
            );
        })}
      </List>

      {/* Collapse Trigger */}
      <Box sx={{ p: 1.5, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <ListItemButton
            onClick={toggleSidebar}
            sx={{
                minHeight: 40,
                justifyContent: sidebarCollapsed ? 'center' : 'initial',
                px: 1.5,
                borderRadius: 1.5,
                bgcolor: 'rgba(255,255,255,0.03)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
            }}
        >
            <ListItemIcon sx={{ minWidth: 0, mr: sidebarCollapsed ? 0 : 1.5, justifyContent: 'center', color: 'rgba(255,255,255,0.5)' }}>
                <Icons.ChevronRight style={{ transform: sidebarCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s', width: 18 }} />
            </ListItemIcon>
            {!sidebarCollapsed && (
                <ListItemText primary="Collapse" primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.7)' }} />
            )}
        </ListItemButton>
      </Box>
    </Drawer>
  );
};

const Header = () => {
  const dispatch = useAppDispatch();
  const { sidebarCollapsed, setThemeStyle, activeTheme } = useUI();
  const { userEmail, isAuthenticated, logout } = useAuth();
  const { profile, loading: profileLoading } = useAppSelector(state => state.adminProfile);
  const { currency, toggleCurrency } = useCurrency();
  const navigate = useNavigate();
  const theme = useTheme();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [themeAnchorEl, setThemeAnchorEl] = useState<null | HTMLElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  
  const open = Boolean(anchorEl);
  const themeOpen = Boolean(themeAnchorEl);

  /**
   * REQUIREMENT: Fetch profile only when the toggle is clicked.
   * Dispatch is moved to handleClick.
   */
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    
    // Trigger API call ONLY on interaction if data isn't already present
    if (isAuthenticated && userEmail && !profile && !profileLoading) {
      dispatch(fetchAdminProfile(userEmail));
    }
  };

  const handleClose = () => setAnchorEl(null);
  const handleLogout = () => { handleClose(); logout(); };
  const handleNavigate = (path: string) => { handleClose(); navigate(path); };

  const handleThemeClick = (event: React.MouseEvent<HTMLElement>) => setThemeAnchorEl(event.currentTarget);
  const handleThemeClose = () => setThemeAnchorEl(null);
  const handleThemeSelect = (style: ThemeStyle) => {
      setThemeStyle(style);
      handleThemeClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
    <AppBar 
      position="fixed" 
      sx={{ 
        width: `calc(100% - ${sidebarCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH}px)`, 
        ml: `${sidebarCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH}px`,
        height: HEADER_HEIGHT,
        bgcolor: theme.palette.mode === 'dark' ? 'rgba(17, 24, 39, 0.8)' : 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(8px)',
        color: 'text.primary',
        boxShadow: '0 1px 0 0 rgba(0,0,0,0.05)',
        borderBottom: theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.08)' : 'none',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        transition: (theme) => theme.transitions.create(['width', 'margin', 'background-color'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', height: '100%', minHeight: HEADER_HEIGHT }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Paper
            onClick={() => setSearchOpen(true)}
            sx={{ 
              p: '4px 12px', 
              display: 'flex', 
              alignItems: 'center', 
              width: { xs: 200, sm: 300 }, 
              bgcolor: 'background.default',
              boxShadow: 'none',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'transparent',
              cursor: 'pointer',
              transition: '0.2s',
              height: 36,
              '&:hover': { borderColor: 'primary.main', bgcolor: 'background.paper' }
            }}
          >
            <Icons.Search style={{ width: 16, height: 16, opacity: 0.5 }} />
            <Typography sx={{ ml: 1.5, flex: 1, fontSize: '0.85rem', color: 'text.secondary', fontWeight: 500 }}>
                Global Search
            </Typography>
            <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1, px: 0.8, py: 0.2 }}>
                <Typography variant="caption" sx={{ fontSize: 9, fontWeight: 700, color: 'text.secondary' }}>⌘K</Typography>
            </Box>
          </Paper>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          
          <Tooltip title="Change Theme Style">
            <IconButton 
              onClick={handleThemeClick}
              size="small"
              sx={{ 
                width: 36, height: 36,
                color: 'text.secondary',
                '&:hover': { color: 'primary.main', bgcolor: 'primary.50' }
              }}
            >
              <PaletteIcon style={{ width: 18, height: 18 }} />
            </IconButton>
          </Tooltip>
          
          <Menu
            anchorEl={themeAnchorEl}
            open={themeOpen}
            onClose={handleThemeClose}
            PaperProps={{
              elevation: 0,
              sx: {
                width: 240, mt: 1.5, borderRadius: 3, border: '1px solid', borderColor: 'divider',
                boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                bgcolor: 'background.paper'
              }
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
             <Box sx={{ px: 2, py: 1.5 }}><Typography variant="caption" fontWeight={800} color="text.secondary">SELECT THEME</Typography></Box>
             
             {[
               { id: 'modern', label: 'Modern Enterprise', color: '#2563EB' },
               { id: 'premium', label: 'Premium Luxe', color: '#0F172A' },
             ].map((t) => (
                <MenuItem 
                    key={t.id} 
                    onClick={() => handleThemeSelect(t.id as ThemeStyle)}
                    selected={activeTheme === t.id}
                    sx={{ gap: 2, py: 1.5, mx: 1, borderRadius: 2, mb: 0.5 }}
                >
                    <Box sx={{ w: 16, h: 16, borderRadius: '50%', bgcolor: t.color, border: '2px solid white', boxShadow: '0 0 0 1px #e2e8f0', width: 14, height: 14 }} />
                    <Typography variant="body2" fontWeight={600}>{t.label}</Typography>
                </MenuItem>
             ))}
          </Menu>

          <Tooltip title={`Switch Currency (${currency})`}>
            <IconButton 
              onClick={toggleCurrency} 
              size="small"
              sx={{ 
                border: '1px solid', 
                borderColor: 'divider', 
                borderRadius: 2, 
                width: 36, 
                height: 36,
                mr: 1,
                color: 'primary.main',
                bgcolor: 'background.paper',
                '&:hover': { bgcolor: 'background.default', borderColor: 'primary.main' }
              }}
            >
              <Typography variant="subtitle2" fontWeight={800} fontSize={14}>
                {currency === 'INR' ? '₹' : '$'}
              </Typography>
            </IconButton>
          </Tooltip>
          
          <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 20, my: 'auto', opacity: 0.5 }} />
          
          <Box 
            onClick={handleClick}
            sx={{ 
                display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer',
                p: 0.5, pr: 1, borderRadius: 8, transition: '0.2s',
                '&:hover': { bgcolor: 'action.hover' }
            }}
          >
            <Avatar 
              src={resolveAdminImage(profile?.image)} 
              sx={{ width: 32, height: 32, border: '2px solid', borderColor: 'background.paper', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }} 
            >
              {!profile?.image && profile?.name ? profile.name.charAt(0) : <Icons.Profile style={{width: 16}}/>}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" fontWeight={700} lineHeight={1.2} fontSize="0.85rem">
                  {profile?.name || 'Admin'}
                </Typography>
                <Typography variant="caption" color="text.secondary" lineHeight={1} fontSize="0.7rem">
                  {userEmail}
                </Typography>
            </Box>
            <Icons.ChevronDown style={{ width: 12, height: 12, opacity: 0.5 }} />
          </Box>
          
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            onClick={handleClose}
            PaperProps={{
              elevation: 0,
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 10px 30px rgba(0,0,0,0.1))',
                mt: 1.5,
                width: 240,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper'
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
             <Box sx={{ px: 2.5, py: 2, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider', mb: 1 }}>
               {profileLoading ? (
                 <Box display="flex" alignItems="center" gap={1} py={1}>
                   <CircularProgress size={14} />
                   <Typography variant="caption" fontWeight={700}>Synchronizing...</Typography>
                 </Box>
               ) : (
                 <>
                   <Typography variant="subtitle2" fontWeight={800} fontSize="0.9rem">{profile?.name || 'Admin'}</Typography>
                   <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{profile?.email || userEmail}</Typography>
                 </>
               )}
             </Box>
             <MenuItem onClick={() => handleNavigate('/profile')} sx={{ py: 1, px: 2.5 }}>
               <ListItemIcon><Icons.Profile style={{ width: 16, height: 16 }} /></ListItemIcon>
               <Typography variant="body2" fontWeight={600} fontSize="0.85rem">My Profile</Typography>
             </MenuItem>
             <MenuItem onClick={() => handleNavigate('/settings')} sx={{ py: 1, px: 2.5 }}>
               <ListItemIcon><Icons.Settings style={{ width: 16, height: 16 }} /></ListItemIcon>
               <Typography variant="body2" fontWeight={600} fontSize="0.85rem">Settings</Typography>
             </MenuItem>
             <Divider sx={{ my: 1 }} />
             <MenuItem onClick={handleLogout} sx={{ py: 1, px: 2.5, color: 'error.main' }}>
               <ListItemIcon sx={{ color: 'error.main' }}><Icons.LogOut style={{ width: 16, height: 16 }} /></ListItemIcon>
               <Typography variant="body2" fontWeight={700} fontSize="0.85rem">Sign Out</Typography>
             </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
    <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

const ProtectedLayout = () => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  
  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', bgcolor: 'background.default' }}>
      <Sidebar />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
        <Header />
        <Box 
          component="main" 
          sx={{ 
            flexGrow: 1, 
            px: { xs: 2, md: 3 }, 
            py: 2, 
            mt: `${HEADER_HEIGHT}px`,
            overflowY: 'auto',
            scrollBehavior: 'smooth',
          }}
        >
          <Box sx={{ maxWidth: '1600px', mx: 'auto', pb: 4 }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/auth" element={<Authentication />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/shops" element={<ShopManagement />} />
        <Route path="/products" element={<ProductManagement />} />
        <Route path="/products/view/:id" element={<ProductDetailViewPage />} />
        <Route path="/products/subcategory/:id" element={<SubcategoryDetailPage />} />
        <Route path="/dimensions" element={<ProductDimensions />} />
        <Route path="/customers" element={<CustomerManagement />} />
        <Route path="/feedback" element={<FeedbackManagement />} />
        <Route path="/push" element={<PushNotificationManagement />} />
        <Route path="/website" element={<WebsiteManagement />} />
        <Route path="/content" element={<ApplicationContentManagement />} />
        <Route path="/sales" element={<SalesReports />} />
        <Route path="/roles" element={<UserRolesManagement />} />
        <Route path="/errors" element={<ErrorManagement />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/audit" element={<AuditLogs />} />
        <Route path="/settings" element={<SystemSettings />} />
        <Route path="/backup" element={<BackupRecovery />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

const GlobalSearchModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const filteredModules = NAVIGATION_MODULES.filter(m => 
        m.group !== 'Hidden' && m.label.toLowerCase().includes(query.toLowerCase())
    );

    useEffect(() => {
        if (open) {
            setQuery('');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [open]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev < filteredModules.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredModules[selectedIndex]) {
                navigate(filteredModules[selectedIndex].path);
                onClose();
            }
        }
    };

    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            maxWidth="sm" 
            fullWidth
            TransitionComponent={Grow}
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: 'hidden',
                    backgroundImage: 'none',
                    bgcolor: 'background.paper',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    mt: '-10vh'
                }
            }}
        >
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Icons.Search style={{ width: 24, height: 24, opacity: 0.5 }} />
                <InputBase
                    inputRef={inputRef}
                    placeholder="Go to page..."
                    fullWidth
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                    onKeyDown={handleKeyDown}
                    sx={{ fontSize: 16, fontWeight: 500 }}
                />
                <Box sx={{ px: 1, py: 0.5, bgcolor: 'action.hover', borderRadius: 1, fontSize: 11, fontWeight: 700, color: 'text.secondary', border: '1px solid', borderColor: 'divider' }}>ESC</Box>
            </Box>
            <DialogContent sx={{ p: 0, maxHeight: 400, overflowY: 'auto' }}>
                {filteredModules.length > 0 ? (
                    <Box sx={{ py: 1 }}>
                        <List sx={{ px: 1 }}>
                            {filteredModules.map((module, idx) => {
                                const Icon = Icons[module.icon as keyof typeof Icons] || Icons.Dashboard;
                                const isSelected = idx === selectedIndex;
                                return (
                                    <ListItemButton
                                        key={module.id}
                                        selected={isSelected}
                                        onClick={() => { navigate(module.path); onClose(); }}
                                        onMouseEnter={() => setSelectedIndex(idx)}
                                        sx={{
                                            borderRadius: 2,
                                            mb: 0.5,
                                            '&.Mui-selected': { bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } },
                                            '&.Mui-selected .MuiListItemIcon-root': { color: 'inherit' },
                                            '&:hover': { bgcolor: 'action.hover' }
                                        }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                                            <Icon />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary={module.label} 
                                            secondary={module.group}
                                            primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }}
                                            secondaryTypographyProps={{ fontSize: 11, color: isSelected ? 'inherit' : 'text.secondary', opacity: isSelected ? 0.8 : 1 }}
                                        />
                                        {isSelected && <Icons.ChevronRight style={{ width: 16, height: 16, opacity: 0.8 }} />}
                                    </ListItemButton>
                                );
                            })}
                        </List>
                    </Box>
                ) : (
                    <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                        <Typography variant="body2">No modules found for "{query}"</Typography>
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default App;