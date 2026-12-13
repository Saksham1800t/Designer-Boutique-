import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useSite } from './data/store';
import Storefront from './site/Storefront';

const Admin = lazy(() => import('./admin/Admin'));

export default function App() {
  const { live, draft, ready } = useSite();
  if (!ready) return <div style={{ minHeight: '100svh' }} aria-busy="true" />;
  return (
    <Suspense fallback={<div style={{ minHeight: '100svh' }} aria-busy="true" />}>
      <Routes>
        <Route path="/" element={<Storefront data={live} />} />
        <Route path="/preview" element={<Storefront data={draft} preview />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<Storefront data={live} />} />
      </Routes>
    </Suspense>
  );
}
