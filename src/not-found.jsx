// Entry of 404.html. Separate from main.jsx, so this page loads none of the homepage's sections.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@/styles/index.css';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import NotFound from '@/sections/NotFound.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <NotFound />
    </ThemeProvider>
  </StrictMode>,
);
