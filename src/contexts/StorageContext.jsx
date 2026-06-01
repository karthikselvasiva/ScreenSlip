import React, { createContext, useContext } from 'react';
import { useIndexedDB } from '../hooks/useIndexedDB';

const StorageContext = createContext(null);

/**
 * StorageProvider — IndexedDB + LocalStorage bridge exposed to all components.
 */
export function StorageProvider({ children }) {
  const storage = useIndexedDB();

  return (
    <StorageContext.Provider value={storage}>
      {children}
    </StorageContext.Provider>
  );
}

/**
 * Hook to access StorageContext
 * @returns {Object}
 */
export function useStorage() {
  const context = useContext(StorageContext);
  if (!context) {
    throw new Error('useStorage must be used within a StorageProvider');
  }
  return context;
}
