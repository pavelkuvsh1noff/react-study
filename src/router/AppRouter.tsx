import { Route, Routes } from 'react-router';
import { MainLayout } from '../layouts/mainLayout/MainLayoput';
import { MainPage } from '../pages/main/mainPage';
import { NotFoundPage } from '../pages/notFound/notFound';
import { AboutPage } from '../pages/about/about';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<MainPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
