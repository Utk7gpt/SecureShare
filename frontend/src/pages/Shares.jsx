
import { useEffect, useState } from "react";
import api from "../services/api";
import {
    Share2,
    Copy,
    Ban,
    RefreshCw,
    Clock,
    CheckCircle,
    XCircle,
    Plus
} from "lucide-react";

function Shares() {
    const [shares, setShares] = useState([]);
    const [files, setFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState("");
    const [expiresInHours, setExpiresInHours] = useState("24");

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchShares = async () => {
        const response = await api.get("/shares/my-shares");
        setShares(response.data.shares || []);
    };

    const fetchFiles = async () => {
        const response = await api.get("/files/my-files");
        setFiles(response.data.files || []);
    };

    const loadData = async () => {
        try {
            setError("");
            await Promise.all([fetchShares(), fetchFiles()]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not load sharing data"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const createShare = async (event) => {
        event.preventDefault();

        if (!selectedFile) {
            setError("Please select a file");
            return;
        }

        const hours = Number(expiresInHours);

        if (!Number.isInteger(hours) || hours < 1 || hours > 168) {
            setError("Expiration must be between 1 and 168 hours");
            return;
        }

        try {
            setCreating(true);
            setError("");
            setMessage("");

            await api.post("/shares", {
                fileId: selectedFile,
                expiresInHours: hours
            });

            setMessage("Sharing link created successfully!");
            setSelectedFile("");
            setExpiresInHours("24");

            await fetchShares();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not create sharing link"
            );
        } finally {
            setCreating(false);
        }
    };

  const copyLink = async (token) => {
    const link = `${api.defaults.baseURL}/shares/${token}`;

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(link);
        } else {
            const textArea = document.createElement("textarea");
            textArea.value = link;
            textArea.style.position = "fixed";
            textArea.style.opacity = "0";

            document.body.appendChild(textArea);
            textArea.select();

            const copied = document.execCommand("copy");
            textArea.remove();

            if (!copied) {
                throw new Error("Clipboard copy failed");
            }
        }

        setMessage("");
setError("");
window.alert("Sharing link copied successfully!");
    } catch (err) {
        console.error("Clipboard error:", err);
        setError("Could not copy link. Check browser clipboard permissions.");
    }
};

    const revokeLink = async (shareId) => {
        const confirmed = window.confirm(
            "Are you sure you want to revoke this sharing link?"
        );

        if (!confirmed) return;

        try {
            setError("");
            await api.patch(`/shares/${shareId}/revoke`);
            setMessage("Sharing link revoked successfully");
            await fetchShares();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not revoke sharing link"
            );
        }
    };

    const getStatus = (share) => {
        if (share.isRevoked) return "Revoked";
        if (new Date(share.expiresAt) < new Date()) return "Expired";
        return "Active";
    };

    return (
        <div className="shares-page">
            <div className="files-heading">
                <div>
                    <h1>Shared Links</h1>
                    <p>Manage links you've shared with others.</p>
                </div>

                <button
                    className="secondary-button"
                    onClick={loadData}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && <div className="auth-error">{error}</div>}
            {message && <div className="share-success">{message}</div>}

            <div className="create-share-card">
                <h2><Plus size={19} /> Create a sharing link</h2>

                <form onSubmit={createShare}>
                    <label htmlFor="share-file">Select file</label>

                    <select
                        id="share-file"
                        value={selectedFile}
                        onChange={(event) =>
                            setSelectedFile(event.target.value)
                        }
                        required
                    >
                        <option value="">Choose an uploaded file</option>

                        {files.map((file) => (
                            <option key={file.id} value={file.id}>
                                {file.name}
                            </option>
                        ))}
                    </select>

                    <label htmlFor="share-expiry">
                        Expiration (hours)
                    </label>

                    <input
                        id="share-expiry"
                        type="number"
                        min="1"
                        max="168"
                        value={expiresInHours}
                        onChange={(event) =>
                            setExpiresInHours(event.target.value)
                        }
                        required
                    />

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={creating || files.length === 0}
                    >
                        <Share2 size={16} />
                        {creating ? "Creating..." : "Create Link"}
                    </button>

                    {files.length === 0 && (
                        <p className="share-help">
                            Upload a file before creating a sharing link.
                        </p>
                    )}
                </form>
            </div>

            <div className="files-toolbar">
                <div>
                    <Share2 size={20} />
                    <span>{shares.length} Sharing Links</span>
                </div>
            </div>

            {loading ? (
                <div className="files-empty">Loading sharing links...</div>
            ) : shares.length === 0 ? (
                <div className="files-empty">
                    <Share2 size={40} />
                    <h3>No shared links yet</h3>
                    <p>Create a link to share one of your files.</p>
                </div>
            ) : (
                <div className="shares-list">
                    {shares.map((share) => {
                        const status = getStatus(share);

                        return (
                            <div className="share-card" key={share._id}>
                                <div className="share-card-top">
                                    <div>
                                        <h3>
                                            {share.file?.originalName ||
                                                "Unknown file"}
                                        </h3>
                                        <p>
                                            Created:{" "}
                                            {new Date(
                                                share.createdAt
                                            ).toLocaleString()}
                                        </p>
                                    </div>

                                    <span
                                        className={`share-status ${status.toLowerCase()}`}
                                    >
                                        {status === "Active" ? (
                                            <CheckCircle size={14} />
                                        ) : (
                                            <XCircle size={14} />
                                        )}
                                        {status}
                                    </span>
                                </div>

                                <div className="share-expiry">
                                    <Clock size={15} />
                                    Expires:{" "}
                                    {new Date(
                                        share.expiresAt
                                    ).toLocaleString()}
                                </div>

                                {status === "Active" && (
                                    <div className="share-actions">
                                        <button
                                            className="secondary-button"
                                            onClick={() =>
                                                copyLink(share.token)
                                            }
                                        >
                                            <Copy size={15} />
                                            Copy Link
                                        </button>

                                        <button
                                            className="secondary-button revoke-button"
                                            onClick={() =>
                                                revokeLink(share._id)
                                            }
                                        >
                                            <Ban size={15} />
                                            Revoke
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Shares;
