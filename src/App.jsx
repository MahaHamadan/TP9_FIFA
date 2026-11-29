import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import AppShell from './components/AppShell';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import ChampionshipsPage from './pages/championships/ChampionshipsPage';
import ChampionshipDetailPage from './pages/championships/ChampionshipDetailPage';
import ChampionshipFormPage from './pages/championships/ChampionshipFormPage';
import ClubsPage from './pages/clubs/ClubsPage';
import ClubDetailPage from './pages/clubs/ClubDetailPage';
import ClubFormPage from './pages/clubs/ClubFormPage';
import PlayersPage from './pages/players/PlayersPage';
import PlayerDetailPage from './pages/players/PlayerDetailPage';
import PlayerFormPage from './pages/players/PlayerFormPage';
import MatchesPage from './pages/matches/MatchesPage';
import MatchDetailPage from './pages/matches/MatchDetailPage';
import MatchFormPage from './pages/matches/MatchFormPage';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/championnats" element={<ChampionshipsPage />} />
            <Route path="/championnats/add" element={<ChampionshipFormPage />} />
            <Route path="/championnats/edit/:id" element={<ChampionshipFormPage />} />
            <Route path="/championnats/:id" element={<ChampionshipDetailPage />} />

            <Route path="/clubs" element={<ClubsPage />} />
            <Route path="/clubs/add" element={<ClubFormPage />} />
            <Route path="/clubs/edit/:id" element={<ClubFormPage />} />
            <Route path="/clubs/:id" element={<ClubDetailPage />} />

            <Route path="/joueurs" element={<PlayersPage />} />
            <Route path="/joueurs/add" element={<PlayerFormPage />} />
            <Route path="/joueurs/edit/:id" element={<PlayerFormPage />} />
            <Route path="/joueurs/:id" element={<PlayerDetailPage />} />

            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/matches/add" element={<MatchFormPage />} />
            <Route path="/matches/edit/:id" element={<MatchFormPage />} />
            <Route path="/matches/:id" element={<MatchDetailPage />} />
          </Route>
        </Route>

        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
