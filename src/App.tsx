import React from 'react';
import { TenantProvider } from './tenant/TenantContext';
import { ThemeProvider } from './themes/ThemeContext';
import { ThemeModeProvider } from './contexts/ThemeModeContext';
import { LayoutProvider } from './contexts/useLayoutContext';
import { NetworkStatusProvider } from './contexts/NetworkStatusContext';
import { ConnectivityBanner } from './components/common/ConnectivityBanner';
import { ToastProvider } from './UI_Componentes/ui';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <NetworkStatusProvider>
      <TenantProvider>
        <ThemeProvider>
          <ThemeModeProvider>
            <LayoutProvider>
              <ToastProvider>
                <ConnectivityBanner />
                <AppRoutes />
              </ToastProvider>
            </LayoutProvider>
          </ThemeModeProvider>
        </ThemeProvider>
      </TenantProvider>
    </NetworkStatusProvider>
  );
}

export default App;
