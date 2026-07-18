import { useEffect, useState } from "react";
import { Image, Trash2, Upload, Save } from "lucide-react";
import { adminApi } from "../api/adminApi";
import "../styles/AdminBanners.css";

function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [forms, setForms] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingKey, setSavingKey] = useState("");
  const [deletingKey, setDeletingKey] = useState("");

  async function loadBanners() {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.getBanners();
      setBanners(data);
      const nextForms = {};
      data.forEach((banner) => {
        nextForms[banner.key] = {
          alt: banner.alt || "",
          preview: banner.image || "",
          imageBase64: "",
          imageUrl: "",
        };
      });
      setForms(nextForms);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBanners();
  }, []);

  function updateForm(key, field, value) {
    setForms((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  }

  function handleFileChange(key, file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForms((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          imageBase64: reader.result,
          preview: reader.result,
          imageUrl: "",
        },
      }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(key) {
    const form = forms[key];
    setSavingKey(key);
    setError("");

    try {
      const updated = await adminApi.updateBanner(key, {
        alt: form.alt,
        imageBase64: form.imageBase64 || undefined,
        imageUrl: form.imageUrl || undefined,
      });

      setBanners((prev) =>
        prev.map((banner) => (banner.key === key ? updated : banner)),
      );
      setForms((prev) => ({
        ...prev,
        [key]: {
          alt: updated.alt,
          preview: updated.image,
          imageBase64: "",
          imageUrl: "",
        },
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingKey("");
    }
  }

  async function handleDelete(key) {
    if (!window.confirm(`Delete ${key} banner?`)) return;

    setDeletingKey(key);
    setError("");

    try {
      const { banner } = await adminApi.deleteBanner(key);
      setBanners((prev) =>
        prev.map((item) => (item.key === key ? banner : item)),
      );
      setForms((prev) => ({
        ...prev,
        [key]: {
          alt: banner.alt,
          preview: "",
          imageBase64: "",
          imageUrl: "",
        },
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingKey("");
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Banner Management</h1>
          <p>Upload and manage storefront banners from admin panel</p>
        </div>
      </header>

      {error && <div className="admin-error-banner">{error}</div>}

      {loading ? (
        <p className="admin-muted">Loading banners...</p>
      ) : (
        <div className="admin-banners-grid">
          {banners.map((banner) => {
            const form = forms[banner.key] || {};
            return (
              <article key={banner.key} className="admin-banner-card">
                <div className="admin-banner-card-header">
                  <Image size={18} />
                  <h2>{banner.label}</h2>
                </div>

                <div className="admin-banner-preview">
                  {form.preview ? (
                    <img src={form.preview} alt={form.alt || banner.label} />
                  ) : (
                    <div className="admin-banner-empty">No banner uploaded</div>
                  )}
                </div>

                <label>
                  Alt Text
                  <input
                    type="text"
                    value={form.alt || ""}
                    onChange={(e) => updateForm(banner.key, "alt", e.target.value)}
                    placeholder="Banner description"
                  />
                </label>

                <label className="admin-file-label">
                  Upload Image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={(e) => handleFileChange(banner.key, e.target.files?.[0])}
                  />
                  <span className="admin-file-btn">
                    <Upload size={16} />
                    Choose Image
                  </span>
                </label>

                <label>
                  Or Image URL
                  <input
                    type="url"
                    value={form.imageUrl || ""}
                    onChange={(e) => updateForm(banner.key, "imageUrl", e.target.value)}
                    placeholder="https://..."
                  />
                </label>

                <div className="admin-banner-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    onClick={() => handleSave(banner.key)}
                    disabled={savingKey === banner.key}
                  >
                    <Save size={16} />
                    {savingKey === banner.key ? "Saving..." : "Update Banner"}
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary danger"
                    onClick={() => handleDelete(banner.key)}
                    disabled={deletingKey === banner.key || !banner.image}
                  >
                    <Trash2 size={16} />
                    {deletingKey === banner.key ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminBanners;
