
import { useEffect, useState } from "react";
import api from "../services/api";
import {
    History,
    RefreshCw,
    UploadCloud,
    Download,
    Trash2,
    Share2,
    User,
    LogIn,
    Clock
} from "lucide-react";

const activityConfig = {
    SIGNUP: {
        label: "Account created",
        icon: User
    },
    LOGIN: {
        label: "Logged in",
        icon: LogIn
    },
    FILE_UPLOAD: {
        label: "File uploaded",
        icon: UploadCloud
    },
    FILE_DOWNLOAD: {
        label: "File downloaded",
        icon: Download
    },
    FILE_DELETE: {
        label: "File deleted",
        icon: Trash2
    },
    SHARE_CREATE: {
        label: "Share link created",
        icon: Share2
    },
    SHARE_REVOKE: {
        label: "Share link revoked",
        icon: Share2
    }
};

function Activity() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchLogs = async () => {
        try {
            setError("");
            const response = await api.get("/audit/my-logs");
            setLogs(response.data.logs || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not fetch activity logs"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    return (
        <div className="activity-page">
            <div className="files-heading">
                <div>
                    <h1>Activity Logs</h1>
                    <p>Track activity across your SecureShare account.</p>
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchLogs}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div className="files-toolbar">
                <div>
                    <History size={20} />
                    <span>{logs.length} Activities</span>
                </div>
            </div>

            {loading ? (
                <div className="files-empty">
                    Loading activity logs...
                </div>
            ) : logs.length === 0 ? (
                <div className="files-empty">
                    <History size={40} />
                    <h3>No activity yet</h3>
                    <p>Your account activity will appear here.</p>
                </div>
            ) : (
                <div className="activity-list">
                    {logs.map((log) => {
                        const config = activityConfig[log.action] || {
                            label: log.action,
                            icon: Clock
                        };

                        const Icon = config.icon;

                        return (
                            <div
                                className="activity-card"
                                key={log._id}
                            >
                                <div className="activity-icon">
                                    <Icon size={19} />
                                </div>

                                <div className="activity-details">
                                    <h3>{config.label}</h3>

                                    <p>
                                        {log.details ||
                                            "Account activity recorded"}
                                    </p>

                                    <span>
                                        {new Date(
                                            log.createdAt
                                        ).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Activity;
