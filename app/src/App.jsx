import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LabProvider } from './context/LabContext';
import Layout from './components/Layout';
import LearnPage from './pages/LearnPage';
import IndustriesPage from './pages/IndustriesPage';
import ReadinessPage from './pages/ReadinessPage';
import InventoryPage from './pages/InventoryPage';
import NextStepPage from './pages/NextStepPage';

export default function App() {
  return (
    <LabProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/learn" replace />} />
            <Route path="learn" element={<LearnPage />} />
            <Route path="industries" element={<IndustriesPage />} />
            <Route path="readiness" element={<ReadinessPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="next-step" element={<NextStepPage />} />
            <Route path="*" element={<Navigate to="/learn" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LabProvider>
  );
}
