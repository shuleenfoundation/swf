import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';
import './styles/forms.css';
import './styles/admin.css';
import './styles/donate.css';
import App from './App.jsx';
import { SiteContentProvider } from './context/SiteContentContext.jsx';
import { SiteImagesProvider } from './context/SiteImagesContext.jsx';
import { OptionsProvider } from './context/OptionsContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SiteContentProvider>
        <SiteImagesProvider>
          <OptionsProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </OptionsProvider>
        </SiteImagesProvider>
      </SiteContentProvider>
    </BrowserRouter>
  </StrictMode>
);
