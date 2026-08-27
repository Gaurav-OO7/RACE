import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { NewNomination } from './pages/NewNomination';
import { BETReview } from './pages/BETReview';
import CBOShortlisting from './pages/CBOReview';
import MISReport from './pages/MISReport';
import UserManagement from './pages/UserManagement';
import { MainLayout } from './Layout/MainLayout';

// Import the five specialized enterprise form components explicitly
import { StarAwardForm } from './pages/Forms/StarAwardForm';
import { PeopleExcellenceForm } from './pages/Forms/PeopleExcellenceForm';
import { AceAwardForm } from './pages/Forms/AceAwardForm';
import { DreamTeamForm } from './pages/Forms/DreamTeamForm';
import { SharedEmployeeSection } from './pages/Forms/SheroesAwardForm';


interface LayoutWrapperProps {
  element: React.ReactElement;
}

const LayoutWrapper: React.FC<LayoutWrapperProps> = ({ element }) => {
  return <MainLayout>{element}</MainLayout>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Core Auth & Navigation Landing Tracks */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/dashboard" element={<LayoutWrapper element={<Dashboard />} />} />
      <Route path="/new-nomination" element={<LayoutWrapper element={<NewNomination />} />} />

      {/* Primary BET Review Route (Lowercase) */}
      <Route path="/bet-review" element={<LayoutWrapper element={<BETReview />} />} />
      {/* Fallback Alias for Capitalized Casing */}
      <Route path="/BETReview" element={<Navigate to="/bet-review" replace />} />

      {/* CBO Shortlisting Route */}
      <Route path="/cbo-review" element={<LayoutWrapper element={<CBOShortlisting />} />} />

      <Route path="/reports" element={<LayoutWrapper element={<MISReport />} />} />

      <Route path="/user" element={<LayoutWrapper element={<UserManagement />} />} />


      {/* Individual Specialized Form Route Layout Allocations */}
      <Route path="/forms/star" element={<LayoutWrapper element={<StarAwardForm />} />} />
      <Route path="/forms/people" element={<LayoutWrapper element={<PeopleExcellenceForm />} />} />
      <Route path="/forms/ace" element={<LayoutWrapper element={<AceAwardForm />} />} />
      <Route path="/forms/dream-team" element={<LayoutWrapper element={<DreamTeamForm />} />} />
      <Route path="/forms/sheroes" element={<LayoutWrapper element={<SharedEmployeeSection />} />} />

      {/* Catch-all Fallback Safety Net */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};