import React from 'react';
import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';

/**
 * Sidebar navigation item with active state.
 * @param {Object} props
 * @param {string} props.to - Route path
 * @param {React.ReactNode} props.icon
 * @param {string} props.label
 * @param {boolean} props.collapsed
 */
export function NavItem({ to, icon, label, collapsed = false }) {
  return (
    <NavLink
      to={to}
      style={{ textDecoration: 'none' }}
    >
      {({ isActive }) => (
        <motion.div
          whileHover={{ x: 2, backgroundColor: isActive ? 'var(--surface-2)' : 'rgba(99, 102, 241, 0.04)' }}
          whileTap={{ scale: 0.98 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: collapsed ? '0' : '10px',
            padding: collapsed ? '10px' : '8px 12px',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 0.15s ease-in-out',
            background: isActive ? 'var(--surface-2)' : 'transparent',
            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            justifyContent: collapsed ? 'center' : 'flex-start',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {isActive && (
            <motion.div
              layoutId="nav-edge"
              style={{
                position: 'absolute',
                left: 0,
                top: '25%',
                bottom: '25%',
                width: '3px',
                background: 'var(--accent-color)',
                borderRadius: '0 2px 2px 0',
              }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          <span
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              color: isActive ? 'var(--accent-color)' : 'inherit',
            }}
          >
            {icon}
          </span>
          {!collapsed && (
            <span
              style={{
                position: 'relative',
                zIndex: 1,
                fontSize: '13px',
                fontWeight: isActive ? 600 : 500,
                fontFamily: "'Inter', sans-serif",
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </span>
          )}
        </motion.div>
      )}
    </NavLink>
  );
}
