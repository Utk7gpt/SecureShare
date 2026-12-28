
import { useEffect, useState } from "react";
import api from "../services/api";
import {
    FolderOpen,
    UploadCloud,
    Download,
    Trash2,
    FileText,
    RefreshCw
} from "lucide-react";

function Files() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    // Fetch user's files
    const fetchFiles = async () => {
        try {
            setError("");
            const response = await api.get("/files/my-files");
            setFiles(response.data.files || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not fetch files"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    // Upload file
    const handleUpload = async (event) => {
        const selectedFile = event.target.files[0];

        if (!selectedFile) return;

        const formData = new FormData();
        formData.append("file", selectedFile);

        setUploading(true);
        setError("");

        try {
            await api.post("/files/upload", formData);
            await fetchFiles();
        } catch (err) {
            setError(
                err.response?.data?.message || "File upload failed"
            );
        } finally {
            setUploading(false);
            event.target.value = "";
        }
    };

    // Download file
    const handleDownload = async (file) => {
        try {
            const response = await api.get(
                `/files/${file.id}/download`,
                { responseType: "blob" }
            );

            const blobUrl = window.URL.createObjectURL(response.data);
            const link = document.createElement("a");

            link.href = blobUrl;
            link.download = file.name || "download";
            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(blobUrl);
        } catch {
            setError("Could not download file");
        }
    };

    // Delete file
    const handleDelete = async (fileId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this file?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/files/${fileId}`);
            await fetchFiles();
        } catch (err) {
            setError(
                err.response?.data?.message || "File deletion failed"
            );
        }
    };

    const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(2)} KB`;
        }
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    return (
        <div className="files-page">
            <div className="files-heading">
                <div>
                    <h1>My Files</h1>
                    <p>Manage your securely stored documents.</p>
                </div>

                <label className="primary-button upload-label">
                    <UploadCloud size={18} />
                    {uploading ? "Uploading..." : "Upload File"}

                    <input
                        type="file"
                        hidden
                        onChange={handleUpload}
                        disabled={uploading}
                    />
                </label>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div className="files-toolbar">
                <div>
                    <FolderOpen size={20} />
                    <span>{files.length} Files</span>
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchFiles}
                    disabled={loading}
                >
                    <RefreshCw size={15} /> Refresh
                </button>
            </div>

            {loading ? (
                <div className="files-empty">Loading your files...</div>
            ) : files.length === 0 ? (
                <div className="files-empty">
                    <FolderOpen size={40} />
                    <h3>No files yet</h3>
                    <p>Upload your first document to get started.</p>
                </div>
            ) : (
                <div className="files-list">
                    {files.map((file) => (
                        <div className="file-row" key={file.id}>
                            <div className="file-info">
                                <FileText size={24} />
                                <div>
                                    <h3>{file.name}</h3>
                                    <p>
                                        {formatSize(file.size)} ·{" "}
                                        {new Date(
                                            file.uploadedAt
                                        ).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            <div className="file-actions">
                                <button
                                    className="icon-button"
                                    title="Download"
                                    onClick={() => handleDownload(file)}
                                >
                                    <Download size={18} />
                                </button>

                                <button
                                    className="icon-button delete-button"
                                    title="Delete"
                                    onClick={() => handleDelete(file.id)}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Files;
