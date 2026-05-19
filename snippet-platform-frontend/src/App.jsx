import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Explore from './pages/Explore';
import Login from './pages/Login';
import Register from './pages/Register';
import SnippetDetail from './pages/SnippetDetail';
import AddEditSnippet from './pages/AddEditSnippet';
import Stats from './pages/Stats';
import Profile from './pages/Profile';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-shell">
          <Navbar />

          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/snippet/:id" element={<SnippetDetail />} />
              <Route path="/dashboard" element={<Navigate to="/profile" replace />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/add" element={<AddEditSnippet />} />
                <Route path="/edit/:id" element={<AddEditSnippet />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="/profile" element={<Profile />} />
              </Route>

              <Route
                path="*"
                element={
                  <div className="page-layout">
                    <div className="container empty">
                      <h1>404</h1>
                      <p>Page not found. The route you requested does not exist.</p>
                    </div>
                  </div>
                }
              />
            </Routes>
          </main>

          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
