
import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import api from "./services/api";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Files from "./pages/Files";
import Shares from "./pages/Shares";
import Activity from "./pages/Activity.jsx";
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
    Plus,
    Clock
} from "lucide-react";

import "./App.css";

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();

    return isAuthenticated
        ? children
        : <Navigate to="/login" replace />;
}

function Dashboard() {
    const { logout } = useAuth();

    const [files, setFiles] = useState([]);
    const [shares, setShares] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setError("");

                const [fileResponse, shareResponse] =
                    await Promise.all([
                        api.get("/files/my-files"),
                        api.get("/shares/my-shares")
                    ]);

                setFiles(fileResponse.data.files || []);
                setShares(shareResponse.data.shares || []);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Could not load dashboard data"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const activeShares = shares.filter(
        (share) =>
            !share.isRevoked &&
            new Date(share.expiresAt) > new Date()
    ).length;

    const recentFiles = [...files]
        .sort(
            (a, b) =>
                new Date(b.uploadedAt) -
                new Date(a.uploadedAt)
        )
        .slice(0, 5);

    const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(2)} KB`;
        }
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <ShieldCheck size={30} />
                    <span>SecureShare</span>
                </div>

                <p className="nav-heading">WORKSPACE</p>

                <nav>
                    <Link
                        to="/dashboard"
                        className="nav-item active"
                    >
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/files" className="nav-item">
                        <FolderOpen size={19} />
                        My Files
                    </Link>

                    <Link to="/shares" className="nav-item">
                        <Share2 size={19} />
                        Shared Links
                    </Link>

                  <Link to="/activity" className="nav-item">
    <History size={19} />
    Activity Logs
</Link>
                </nav>

                <div className="sidebar-bottom">
                    <a className="nav-item">
                        <Settings size={19} />
                        Settings
                    </a>

                    <button
                        className="nav-item"
                        onClick={logout}
                    >
                        <LogOut size={19} />
                        Logout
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
                        <button
                            className="icon-button"
                            aria-label="Search"
                        >
                            <Search size={19} />
                        </button>

                        <button
                            className="icon-button"
                            aria-label="Notifications"
                        >
                            <Bell size={19} />
                        </button>

                        <div className="avatar">U</div>
                    </div>
                </header>

                <section className="welcome">
                    <div>
                        <span className="eyebrow">
                            YOUR SECURE WORKSPACE
                        </span>

                        <h1>Welcome to SecureShare.</h1>

                        <p>
                            Your files, protected and always within reach.
                        </p>
                    </div>

                    <Link
                        to="/files"
                        className="primary-button"
                    >
                        <Plus size={18} />
                        Upload File
                    </Link>
                </section>

                {error && (
                    <div className="auth-error">{error}</div>
                )}

                <section className="stats">
                    <div className="stat-card">
                        <FolderOpen />

                        <p>Total Files</p>

                        <h2>
                            {loading ? "--" : files.length}
                        </h2>
                    </div>

                    <div className="stat-card">
                        <Share2 />

                        <p>Active Shares</p>

                        <h2>
                            {loading ? "--" : activeShares}
                        </h2>
                    </div>

                    <div className="stat-card">
                        <ShieldCheck />

                        <p>Security Status</p>

                        <h2 className="secure-text">
                            Protected
                        </h2>
                    </div>
                </section>

                <section className="files-section">
                    <div className="section-header">
                        <div>
                            <h2>Recent Files</h2>

                            <p>
                                Your recently uploaded documents.
                            </p>
                        </div>

                        <Link
                            to="/files"
                            className="secondary-button"
                        >
                            View all
                        </Link>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            Loading your files...
                        </div>
                    ) : recentFiles.length === 0 ? (
                        <div className="empty-state">
                            <div className="upload-icon">
                                <UploadCloud size={35} />
                            </div>

                            <h3>No files uploaded yet</h3>

                            <p>
                                Upload your first document to get started.
                            </p>

                            <Link
                                to="/files"
                                className="primary-button"
                            >
                                <Plus size={16} />
                                Upload File
                            </Link>
                        </div>
                    ) : (
                        <div className="dashboard-recent-files">
                            {recentFiles.map((file) => (
                                <div
                                    className="dashboard-file-row"
                                    key={file.id}
                                >
                                    <div className="dashboard-file-info">
                                        <FolderOpen size={21} />

                                        <div>
                                            <h3>{file.name}</h3>

                                            <p>
                                                {formatSize(file.size)}
                                                {" · "}
                                                {new Date(
                                                    file.uploadedAt
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <Clock size={16} />
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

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
    path="/activity"
    element={
        <ProtectedRoute>
            <Activity />
        </ProtectedRoute>
    }
/>
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

export default App;
