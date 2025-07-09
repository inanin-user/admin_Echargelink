// NotificationContext.tsx
"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface NotificationContextType {
  notificationNumber: number;
  setNotificationNumber: (count: number | ((prev: number) => number)) => void; // Allow function or number
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notificationNumber, setNotificationNumber] = useState<number>(0); // Explicitly set type

  return (
    <NotificationContext.Provider value={{ notificationNumber, setNotificationNumber }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};