import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import RoommateSearchPage from './pages/RoommateSearchPage';
import ListingSearchPage from './pages/ListingSearchPage';
import CreateListingPage from './pages/CreateListingPage';
import MessagesPage from './pages/MessagesPage';
import Layout from './components/Layout';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <Navigate to="/home" /> : <>{children}</>;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicRoute><WelcomePage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          
          <Route path="/home" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<HomePage />} />
          </Route>
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="profile" element={<ProfilePage />} />
            <Route path="roommates" element={<RoommateSearchPage />} />
            <Route path="listings" element={<ListingSearchPage />} />
            <Route path="create-listing" element={<CreateListingPage />} />
            <Route path="messages" element={<MessagesPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
