import { useEffect, useState } from "react";
import { Film, Trash2, Upload, Save } from "lucide-react";
import { adminApi } from "../api/adminApi";
import "../styles/AdminHomeVideo.css";

function AdminHomeVideo() {
  const [video, setVideo] = useState({ src: "", poster: "", alt: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadVideo() {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.getHomeVideo();
      setVideo(data);
      setPreview(data.src || "");
      setAlt(data.alt || "");
      setVideoUrl("");
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVideo();
  }, []);

  function handleFileChange(nextFile) {
    if (!nextFile) return;
    if (nextFile.size > 80 * 1024 * 1024) {
      setError("Video is too large. Please use a file under 80 MB.");
      return;
    }

    setError("");
    setFile(nextFile);
    setVideoUrl("");
    setPreview(URL.createObjectURL(nextFile));
  }

  async function handleSave() {
    if (!file && !videoUrl && !video.src) {
      setError("Please upload a video or provide a video URL.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("alt", alt);
      if (file) formData.append("video", file);
      if (videoUrl.trim()) formData.append("videoUrl", videoUrl.trim());

      const updated = await adminApi.updateHomeVideo(formData);
      setVideo(updated);
      setPreview(updated.src || "");
      setAlt(updated.alt || "");
      setFile(null);
      setVideoUrl("");
      setMessage("Home banner video updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!video.src || !window.confirm("Remove the home banner video?")) return;

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      const { video: next } = await adminApi.deleteHomeVideo();
      setVideo(next);
      setPreview("");
      setFile(null);
      setVideoUrl("");
      setMessage("Home banner video removed.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Home Banner Video</h1>
          <p>Upload the short video that plays in the bottom-right corner of the home banner</p>
        </div>
      </header>

      {error && <div className="admin-error-banner">{error}</div>}
      {message && <div className="admin-success-banner">{message}</div>}

      {loading ? (
        <p className="admin-muted">Loading video...</p>
      ) : (
        <article className="admin-home-video-card">
          <div className="admin-home-video-card-header">
            <Film size={18} />
            <h2>Corner Video</h2>
          </div>

          <div className="admin-home-video-preview">
            {preview ? (
              <video src={preview} controls muted playsInline loop />
            ) : (
              <div className="admin-home-video-empty">No video uploaded</div>
            )}
          </div>

          <label>
            Video label
            <input
              type="text"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Home banner video"
            />
          </label>

          <label className="admin-file-label">
            Upload video
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
            <span className="admin-file-btn">
              <Upload size={16} />
              {file ? file.name : "Choose MP4 / WEBM"}
            </span>
          </label>
          <p className="admin-home-video-hint">
            Landscape MP4 works best. Keep the file under 80 MB for faster upload.
          </p>

          <label>
            Or video URL
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => {
                setVideoUrl(e.target.value);
                if (e.target.value) setFile(null);
              }}
              placeholder="https://..."
            />
          </label>

          <div className="admin-banner-actions">
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Video"}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-secondary danger"
              onClick={handleDelete}
              disabled={deleting || !video.src}
            >
              <Trash2 size={16} />
              {deleting ? "Deleting..." : "Remove Video"}
            </button>
          </div>
        </article>
      )}
    </div>
  );
}

export default AdminHomeVideo;
