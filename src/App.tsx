import React from 'react';
import MainLayout from "./layouts/MainLayout";
import "./App.css";

import { useStore } from './store/useStore';

function App() {
  const { hydrate, theme } = useStore();

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', theme);
    }
  }, [theme]);

  return (
    <MainLayout />
  );
}

export default App;
