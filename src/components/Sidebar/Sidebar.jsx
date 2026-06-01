import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Video, Clock, Settings, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { NavItem } from './NavItem';
import { useApp } from '../../contexts/AppContext';

const navItems = [
  { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/recorder', icon: <Video size={20} />, label: 'Recorder' },
  { to: '/history', icon: <Clock size={20} />, label: 'History' },
  { to: '/settings', icon: <Settings size={20} />, label: 'Settings' },
];

/**
 * Sidebar navigation — collapsible with animated transition.
 */
export function Sidebar() {
  const { settings, toggleSidebar } = useApp();
  const collapsed = settings.sidebarCollapsed;

  return (
    <motion.aside
      animate={{
        width: collapsed ? 72 : 240,
      }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{
        height: '100vh',
        background: 'var(--card-bg)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        padding: collapsed ? '20px 10px' : '20px 14px',
        flexShrink: 0,
        position: 'relative',
        zIndex: 50,
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: collapsed ? '8px 0' : '8px 4px',
          marginBottom: '28px',
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'var(--accent-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 2px 6px rgba(99, 102, 241, 0.25)',
          }}
        >
          <Video size={16} color="#fff" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: '18px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              letterSpacing: '-0.02em',
            }}
          >
            ScreenSlip
          </motion.span>
        )}
      </div>

      {/* Navigation */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {navItems.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            icon={item.icon}
            label={item.label}
            collapsed={collapsed}
          />
        ))}
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={toggleSidebar}
        className="focus-ring"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '8px 12px',
          borderRadius: '8px',
          border: '1px solid var(--border-color)',
          background: 'var(--surface-2)',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          fontSize: '13px',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 500,
          transition: 'all 0.15s ease-in-out',
          marginTop: '8px',
        }}
      >
        {collapsed ? (
          <ChevronsRight size={16} />
        ) : (
          <>
            <ChevronsLeft size={16} />
            <span>Collapse</span>
          </>
        )}
      </button>
    </motion.aside>
  );
}
