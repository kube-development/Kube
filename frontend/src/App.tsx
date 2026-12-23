import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { WarehouseAppShell } from './components/templates/WarehouseAppShell';
import { LoginPage } from './pages/LoginPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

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
                element={
                  <PlaceholderPage
                    title="داشبورد و موجودی لحظه‌ای"
                    storyCode="US-05"
                    description="اتصال احراز هویت و App Shell با موفقیت انجام شد. لیست موجودی زنده در تسک US-05 پیاده‌سازی می‌شود."
                  />
                }
              />
              <Route
                path="inbound"
                element={
                  <PlaceholderPage
                    title="ثبت بارنامه و ورود کالا"
                    storyCode="US-03"
                    accent="success"
                    description="فرم ورود کالا با دو شناسه یکتا (شماره سریال و کد رهگیری) در تسک US-03 به POST /api/inbound متصل می‌شود."
                  />
                }
              />
              <Route
                path="outbound"
                element={
                  <PlaceholderPage
                    title="ثبت حواله و خروج کالا"
                    storyCode="US-04"
                    accent="warning"
                    description="فرم خروج کالا با تطبیق دو شناسه یکتا در تسک US-04 به POST /api/outbound متصل می‌شود."
                  />
                }
              />
              <Route
                path="history"
                element={
                  <PlaceholderPage
                    title="تاریخچه تراکنش‌ها و رهگیری"
                    storyCode="US-05"
                    description="جستجو و صفحه‌بندی تاریخچه ورود و خروج کالاها در تسک US-05 پیاده‌سازی می‌شود."
                  />
                }
              />
              <Route
                path="catalog"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <PlaceholderPage
                      title="مدیریت کاتالوگ کالاها (مخصوص مدیر)"
                      storyCode="US-02"
                      description="مدیریت اقلام لوازم خانگی (افزودن، ویرایش و حذف) در تسک US-02 به /api/products متصل می‌شود."
                    />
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