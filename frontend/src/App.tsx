import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { WarehouseAppShell } from './components/templates/WarehouseAppShell';
import { CatalogAdminPage } from './pages/CatalogAdminPage';
import { InboundPage } from './pages/InboundPage';
import { InventoryLogsPage } from './pages/InventoryLogsPage';
import { LoginPage } from './pages/LoginPage';
import { OutboundPage } from './pages/OutboundPage';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <WarehouseAppShell />
                </ProtectedRoute>
              }
            >
              <Route
                index
                element={<InventoryLogsPage key="summary" defaultTab="summary" />}
              />
              <Route
                path="inbound"
                element={<InboundPage />}
              />
              <Route
                path="outbound"
                element={<OutboundPage />}
              />
              <Route
                path="history"
                element={<InventoryLogsPage key="transactions" defaultTab="transactions" />}
              />
              <Route
                path="catalog"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <CatalogAdminPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;