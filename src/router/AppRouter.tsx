import { Route, Routes } from 'react-router';
import { MainLayout } from '../layouts/mainLayout/MainLayout';
import { MainPage } from '../pages/main/mainPage';
import { NotFoundPage } from '../pages/notFound/notFound';
import { AboutPage } from '../pages/about/about';
import { DetailedCharacter } from '../components/detailedCharacter/detailedCharacter';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<MainPage />}>
          <Route path="character/:id" element={<DetailedCharacter />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
