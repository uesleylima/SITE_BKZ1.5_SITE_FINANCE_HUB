
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Menu, 
  Map as MapIcon, 
  Compass, 
  Rocket, 
  Settings, 
  LogOut, 
  User as UserIcon,
  LayoutDashboard,
  Sun,
  Moon,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import NotificationWidget from '@/components/Notifications/NotificationWidget';
import AlertWidget from '@/components/Notifications/AlertWidget';
import Logo from '@/components/Logo';
import Rover from '@/components/Rover';
import { cn } from '@/lib/utils';

export default function TopBar({ toggleSidebar, mobileMenuOpen }) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  // Task 6: Debounce state for logout
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Safe access to user data
  const userEmail = user?.email || '';
  const userInitial = userEmail.substring(0, 2).toUpperCase();
  const userName = user?.user_metadata?.full_name || 'Investidor';
  const userAvatar = user?.user_metadata?.avatar_url;

  // Task 6: Debounced Logout Handler
  const handleLogout = async (e) => {
    e.preventDefault();
    
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      console.log('[UserMenu] Logout initiated');
      await signOut();
      console.log('[UserMenu] Logout completed');
      // No need to set false, we redirect
    } catch (error) {
      console.error('Logout error:', error);
      setIsLoggingOut(false);
    }
  };

  // Custom Premium Navigation Button Component
  const PremiumNavButton = ({ to, icon: Icon, label }) => {
    const [isHovered, setIsHovered] = useState(false);
    
    return (
      <Link to={to}>
        <button
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ease-out",
          )}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            // Existing shadow and transform
            boxShadow: isHovered 
              ? '0 4px 12px rgba(0, 0, 0, 0.12)' 
              : '0 2px 8px rgba(0, 0, 0, 0.06)',
            transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
          }}
        >
          <Icon 
            className="w-4 h-4 transition-colors duration-200" // Added transition for color
            style={{ color: isHovered ? '#00A2DD' : 'var(--text)' }} // Cyan color on hover
          />
          <span 
            className="font-medium text-sm transition-colors duration-200" // Added transition for color
            style={{ color: isHovered ? '#00A2DD' : 'var(--text)' }} // Cyan color on hover
          >
            {label}
          </span>
        </button>
      </Link>
    );
  };

  // Notification Icon Wrapper with Golden Glow
  const NotificationWrapper = ({ children }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex items-center justify-center cursor-pointer transition-all duration-200"
        style={{
          transform: isHovered ? 'scale(1.1)' : 'scale(1)',
          color: isHovered ? '#B08D57' : 'var(--text-muted)', // Classic Gold on hover
        }}
      >
        {children}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b shadow-sm transition-colors duration-300 h-[72px]"
            style={{ 
              backgroundColor: 'var(--surface)', 
              borderColor: 'var(--border)' 
            }}>
      <div className="flex h-full items-center px-4 md:px-6 gap-3">
        
        {/* Left Section: Logo & Mobile Menu */}
        <div className="flex items-center shrink-0">
          <Sheet>
            <SheetTrigger asChild>
              <Button onClick={toggleSidebar} variant="ghost" size="icon" className="lg:hidden mr-2" style={{ color: 'var(--text-2)' }}>
                <Menu className="h-5 w-5" />
                <span className="sr-only">Menu</span>
              </Button>
            </SheetTrigger>
             <SheetContent side="left" className="w-[300px] p-0" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
              <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
                <Logo />
              </div>
              <div className="flex flex-col py-4">
                 {/* Mobile Navigation Links */}
                <Link to="/dashboard" className="flex items-center gap-3 px-6 py-3 hover:bg-[var(--surface-hover)]" style={{ color: 'var(--text)' }}>
                  <LayoutDashboard className="w-5 h-5" /> Dashboard
                </Link>
                <Link to="/mapa-oportunidades" className="flex items-center gap-3 px-6 py-3 hover:bg-[var(--surface-hover)]" style={{ color: 'var(--text)' }}>
                  <MapIcon className="w-5 h-5" /> Mapa de Oportunidades
                </Link>
                <Link to="/bussola-investidor" className="flex items-center gap-3 px-6 py-3 hover:bg-[var(--surface-hover)]" style={{ color: 'var(--text)' }}>
                  <Compass className="w-5 h-5" /> Bússola
                </Link>
                <Link to="/acelerador" className="flex items-center gap-3 px-6 py-3 hover:bg-[var(--surface-hover)]" style={{ color: 'var(--text)' }}>
                  <Rocket className="w-5 h-5" /> Acelerador
                </Link>
              </div>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <div className="hidden md:flex transform scale-[0.85] origin-left">
             <Logo />
          </div>
        </div>

        {/* Center-Left Section: Ticker */}
        <div className="flex-1 flex items-center min-w-0 px-2 lg:pr-4 overflow-hidden justify-center">
           <div className="hidden lg:block w-full max-w-[700px] h-9">
              <div className="w-full h-full rounded-lg flex items-center px-3"
                   style={{ 
                     backgroundColor: 'rgba(0, 0, 0, 0.04)', // Lighter background
                     borderRadius: '8px'
                   }}>
                <Rover 
                  className="font-medium"
                  positiveColor="#16a34a" 
                  negativeColor="#dc2626" 
                />
              </div>
           </div>
        </div>

        {/* Center-Right Section: Navigation Buttons */}
        <nav className="hidden lg:flex items-center gap-3 shrink-0">
            <PremiumNavButton 
              to="/mapa-oportunidades"
              icon={MapIcon}
              label="Mapa de Oportunidades"
            />
            
            <PremiumNavButton 
              to="/bussola-investidor"
              icon={Compass}
              label="Bússola do Investidor"
            />

            <PremiumNavButton 
              to="/acelerador"
              icon={Rocket}
              label="Acelerador"
            />
        </nav>

        {/* Spacer */}
        <div className="w-2"></div>

        {/* Right Section: Widgets & User */}
        <div className="flex items-center gap-3 shrink-0">
          
          {/* Notification Bells */}
          <div className="flex items-center gap-3">
            <NotificationWrapper>
              <AlertWidget />
            </NotificationWrapper>
            
            <NotificationWrapper>
              <NotificationWidget />
            </NotificationWrapper>
          </div>

          <div className="h-6 w-px hidden sm:block" style={{ backgroundColor: 'var(--border)' }}></div>

          {/* User Avatar - Premium Style */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div 
                className="relative h-10 w-10 rounded-lg p-0 transition-all duration-200 cursor-pointer flex items-center justify-center hover:scale-105"
                style={{
                  backgroundColor: 'var(--surface)',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.06)';
                }}
              >
                <Avatar className="h-full w-full rounded-lg bg-transparent">
                  <AvatarImage src={userAvatar} alt={userEmail} className="rounded-lg object-cover" />
                  <AvatarFallback className="rounded-lg bg-transparent font-medium" style={{ color: 'var(--primary)' }}>
                    {userInitial}
                  </AvatarFallback>
                </Avatar>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-72" align="end" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none" style={{ color: 'var(--text)' }}>{userName}</p>
                  <p className="text-xs leading-none" style={{ color: 'var(--text-muted)' }}>{userEmail}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator style={{ backgroundColor: 'var(--border)' }} />
              
              <DropdownMenuItem onClick={() => window.location.href = '/dashboard'} className="cursor-pointer" style={{ color: 'var(--text)' }}>
                <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.location.href = '/admin/configuracoes'} className="cursor-pointer" style={{ color: 'var(--text)' }}>
                <UserIcon className="mr-2 h-4 w-4" /> Minha Conta
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.location.href = '/admin/configuracoes/mapa-oportunidades'} className="cursor-pointer" style={{ color: 'var(--text)' }}>
                <Settings className="mr-2 h-4 w-4" /> Config. Mapa
              </DropdownMenuItem>
              
              <DropdownMenuSeparator style={{ backgroundColor: 'var(--border)' }} />
              
              {/* Theme Toggle Section */}
              <div className="px-2 py-2">
                <div className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--bg)' }}>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold" style={{ color: 'var(--text)' }}>Tema {theme === 'dark' ? 'Escuro' : 'Claro'}</span>
                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {theme === 'dark' ? 'Conforto visual noturno' : 'Melhor legibilidade diurna'}
                    </span>
                  </div>
                  <Switch 
                    checked={theme === 'dark'}
                    onCheckedChange={toggleTheme}
                    className="data-[state=checked]:bg-[var(--primary)]"
                  />
                </div>
              </div>

              <DropdownMenuSeparator style={{ backgroundColor: 'var(--border)' }} />
              
              {/* Task 6: Debounced Logout Button */}
              <DropdownMenuItem 
                className="text-red-600 cursor-pointer hover:bg-red-50 focus:bg-red-50 dark:hover:bg-red-900/20 dark:focus:bg-red-900/20" 
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <LogOut className="mr-2 h-4 w-4" /> 
                )}
                <span>{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
