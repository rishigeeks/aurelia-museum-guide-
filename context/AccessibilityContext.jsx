'use client';

import { createContext, useContext, useState } from 'react';

const AccessibilityContext = createContext(null);

// Global UI Preferences via React Context API (INT252 Unit III & Unit VI)
export function AccessibilityProvider({ children }) {
  const [largeText, setLargeText] = useState(false);

  const toggleLargeText = () => setLargeText((prev) => !prev);

  return (
    <AccessibilityContext.Provider value={{ largeText, toggleLargeText }}>
      <div className={largeText ? 'text-[17px] leading-relaxed' : 'text-base'}>
        {children}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return context;
}
