import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { Header } from '../components/Header/Header';
import { ToastContainer } from '../components/UI/ToastContainer';

/**
 * Main layout wrapper: Sidebar + Header + animated content area.
 */
export function MainLayout() {
  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--surface)',
      }}
    >
      <Sidebar />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Header />
        <main
          style={{
            flex: 1,
            overflow: 'auto',
            padding: '28px',
          }}
        >
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
