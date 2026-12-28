
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Files from "./pages/Files";
import { Link } from "react-router-dom";
import Shares from "./pages/Shares.jsx";
import {
    ShieldCheck,
    LayoutDashboard,
    FolderOpen,
    Share2,
    History,
    Settings,
    LogOut,
    Search,
    Bell,
    UploadCloud,
    Plus
} from "lucide-react";

import "./App.css";

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();

    return isAuthenticated
        ? children
        : <Navigate to="/login" replace />;
}

// Dashboard component
function Dashboard() {
    const { logout } = useAuth();

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <ShieldCheck size={30} />
                    <span>SecureShare</span>
                </div>

                <p className="nav-heading">WORKSPACE</p>

                <nav>
                    <a className="nav-item active">
                        <LayoutDashboard size={19} /> Dashboard
                    </a>
                    <Link to="/files" className="nav-item">
    <FolderOpen size={19} /> My Files
</Link>
                    <a className="nav-item">
                        <Share2 size={19} /> Shared Links
                    </a>
                    <a className="nav-item">
                        <History size={19} /> Activity Logs
                    </a>
                </nav>

                <div className="sidebar-bottom">
                    <a className="nav-item">
                        <Settings size={19} /> Settings
                    </a>

                    <button className="nav-item" onClick={logout}>
                        <LogOut size={19} /> Logout
                    </button>
                </div>
            </aside>

            <main className="main">
                <header className="topbar">
                    <div>
                        <h2>Dashboard</h2>
                        <p>Manage your files securely.</p>
                    </div>

                    <div className="top-actions">
                        <button className="icon-button" aria-label="Search">
                            <Search size={19} />
                        </button>
                        <button className="icon-button" aria-label="Notifications">
                            <Bell size={19} />
                        </button>
                        <div className="avatar">U</div>
                    </div>
                </header>

                <section className="welcome">
                    <div>
                        <span className="eyebrow">YOUR SECURE WORKSPACE</span>
                        <h1>Welcome to SecureShare.</h1>
                        <p>Your files, protected and always within reach.</p>
                    </div>

                    <button className="primary-button">
                        <Plus size={18} /> Upload File
                    </button>
                </section>

                <section className="stats">
                    <div className="stat-card">
                        <FolderOpen />
                        <p>Total Files</p>
                        <h2>--</h2>
                    </div>

                  <Link to="/shares">
    <Share2 size={18} />
    <span>Shared Links</span>
</Link>

                    <div className="stat-card">
                        <ShieldCheck />
                        <p>Security Status</p>
                        <h2 className="secure-text">Protected</h2>
                    </div>
                </section>

                <section className="files-section">
                    <div className="section-header">
                        <div>
                            <h2>Recent Files</h2>
                            <p>Your uploaded documents will appear here.</p>
                        </div>
                        <button className="secondary-button">View all</button>
                    </div>

                    <div className="empty-state">
                        <div className="upload-icon">
                            <UploadCloud size={35} />
                        </div>
                        <h3>No files displayed yet</h3>
                        <p>Connect your account to start managing your files.</p>
                    </div>
                </section>
            </main>
        </div>
    );
}

// Main application component
function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/files"
                element={
                    <ProtectedRoute>
                        <Files />
                    </ProtectedRoute>
                }
                      />
                      <Route
              path="/shares"
              element={
                  <ProtectedRoute>
                      <Shares />
                  </ProtectedRoute>
              }
          />
            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

export default App;
