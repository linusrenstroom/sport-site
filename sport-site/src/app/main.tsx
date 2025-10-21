import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import "./globals.css";
import App from './App';
import { ThemeProvider } from '../context/ThemeContext';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>     {/* 👈 Lägg den här */}
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
