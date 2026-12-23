
import React, { useMemo, useState } from "react";
import '../../theme/fonts';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../../components/SideBar/SideBar';
import { TopBar } from '../../components/TopBar/TopBar';
import { Box } from "@mui/material";
import { useSelector } from 'react-redux';
import { ShellPageContext } from './ShellPageContext';
import { brandColors, brandRail } from '../../theme/brandTokens';

export const DashboardLayout = () => {
  const user = useSelector((state: any) => state.auth.user);
  const displayName = user ? (user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username) : "Guest";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [actualSidebarOpen, setActualSidebarOpen] = useState(false);
  // A BrandPage asks for bleed: no gutters, so its band meets the top bar and
  // the rail, on the brand page surface.
  const [bleed, setBleed] = useState(false);
  const shellPage = useMemo(() => ({ setBleed }), []);

  // Generate initials from user data
  const getInitials = () => {
    if (!user) return "G";
    if (user.first_name && user.last_name) {
      return (user.first_name[0] + user.last_name[0]).toUpperCase();
    } else if (user.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return "G";
  };

  const handleSidebarChange = (isOpen: boolean) => {
    setActualSidebarOpen(isOpen);
  };

  return (
    <Box 
      display="flex" 
      height="100vh"
      sx={{
        width: '100%',
        overflow: 'hidden',
      }}
    >
      <Sidebar onOpenChange={handleSidebarChange} isOpen={sidebarOpen} />
      <Box 
        flexGrow={1} 
        display="flex" 
        flexDirection="column" 
        sx={{ 
          width: '100%',
          maxWidth: '100%',
          marginLeft: { 
            xs: 0, // Mobile: no margin (sidebar overlays)
            sm: actualSidebarOpen ? brandRail.expanded : brandRail.collapsed,
          },
          transition: 'margin-left 0.08s cubic-bezier(0.4, 0, 0.2, 1)', 
          willChange: 'margin-left', 
          boxSizing: 'border-box', 
          minWidth: 0,
          position: 'relative',
          zIndex: 200,
          backgroundColor: 'transparent',
        }}
      >
        <TopBar name={displayName} initials={getInitials()} onToggleSidebar={() => setSidebarOpen(prev => !prev)} />
        <Box 
          component="main" 
          flexGrow={1} 
          sx={{
            // All page gutters live here (left includes the old 0.5rem column
            // inset). The top gutter is a margin, as the old top-bar bottom
            // margin was, so it stays put while main scrolls.
            ...(bleed
              ? { padding: 0, backgroundColor: brandColors.surface }
              : {
                  marginTop: '20px',
                  paddingLeft: { xs: '1rem', sm: '1.5rem', md: '2rem' },
                  paddingRight: { xs: '0.5rem', sm: '1rem', md: '1.5rem' },
                  '@media (max-width: 768px)': { marginTop: '15px' },
                }),
            overflow: 'auto',
            width: '100%',
            maxWidth: '100%',
            contain: 'layout style',
            '&::-webkit-scrollbar': {
              display: 'none',
            },
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          <ShellPageContext.Provider value={shellPage}>
            <Outlet />
          </ShellPageContext.Provider>
        </Box>
      </Box>
    </Box>
  );
}