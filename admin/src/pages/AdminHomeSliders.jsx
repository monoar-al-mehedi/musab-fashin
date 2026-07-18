import { useEffect, useState } from "react";
import { LayoutGrid, Trash2, Upload, Save } from "lucide-react";
import { adminApi } from "../api/adminApi";
import "../styles/AdminHomeSliders.css";

const COLLECTION_TABS = [
  { key: "menswear", label: "Menswear" },
  { key: "womenswear", label: "Womenswear" },
  { key: "kidswear", label: "Kidswear" },
  { key: "footwear", label: "Footwear" },
  { key: "accessories", label: "Accessories" },
];

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

function formKey(collectionKey, itemKey) {
  return `${collectionKey}:${itemKey}`;
}

function AdminHomeSliders() {
  const [collections, setCollections] = useState([]);
  const [activeTab, setActiveTab] = useState("menswear");
  const [forms, setForms] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingKey, setSavingKey] = useState("");
  const [deletingKey, setDeletingKey] = useState("");
  const [imageLoadingKey, setImageLoadingKey] = useState("");

  async function loadCollections() {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.getHomeSliders();
      setCollections(data);

      const nextForms = {};
      data.forEach((collection) => {
        collection.items.forEach((item) => {
          nextForms[formKey(collection.key, item.key)] = {
            name: item.name || "",
            description: item.description || "",
            path: item.path || "",
            preview: item.image || "",
            imageBase64: "",
            imageUrl: "",
          };
        });
      });
      setForms(nextForms);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCollections();
  }, []);

  function updateForm(collectionKey, itemKey, field, value) {
    const key = formKey(collectionKey, itemKey);
    setForms((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  }

  async function handleFileChange(collectionKey, itemKey, file) {
    if (!file) return;

    const key = formKey(collectionKey, itemKey);
    setImageLoadingKey(key);
    setError("");

    try {
      const dataUrl = await readImageFile(file);
      setForms((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          imageBase64: dataUrl,
          preview: dataUrl,
          imageUrl: "",
        },
      }));
    } catch (err) {
      setError(err.message || "Failed to load image");
    } finally {
      setImageLoadingKey("");
    }
  }

  async function handleSave(collectionKey, itemKey) {
    const key = formKey(collectionKey, itemKey);
    const form = forms[key];
    setSavingKey(key);
    setError("");

    try {
      const updated = await adminApi.updateHomeSliderItem(collectionKey, itemKey, {
        name: form.name,
        description: form.description,
        path: form.path,
        imageBase64: form.imageBase64 || undefined,
        imageUrl: form.imageUrl || undefined,
      });

      setCollections((prev) =>
        prev.map((collection) =>
          collection.key === collectionKey
            ? {
                ...collection,
                items: collection.items.map((item) =>
                  item.key === itemKey ? updated : item,
                ),
              }
            : collection,
        ),
      );

      setForms((prev) => ({
        ...prev,
        [key]: {
          name: updated.name,
          description: updated.description,
          path: updated.path,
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

  async function handleResetImage(collectionKey, itemKey) {
    const key = formKey(collectionKey, itemKey);
    if (!window.confirm("Reset this category image to default?")) return;

    setDeletingKey(key);
    setError("");

    try {
      const { item } = await adminApi.deleteHomeSliderImage(collectionKey, itemKey);

      setCollections((prev) =>
        prev.map((collection) =>
          collection.key === collectionKey
            ? {
                ...collection,
                items: collection.items.map((entry) =>
                  entry.key === itemKey ? item : entry,
                ),
              }
            : collection,
        ),
      );

      setForms((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          preview: item.image,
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

  const activeCollection = collections.find((collection) => collection.key === activeTab);

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Home Page Sliders</h1>
          <p>Manage category images and details for all home page sliders</p>
        </div>
      </header>

      {error && <div className="admin-error-banner">{error}</div>}

      <div className="admin-home-slider-tabs">
        {COLLECTION_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={activeTab === tab.key ? "active" : ""}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="admin-muted">Loading sliders...</p>
      ) : !activeCollection ? (
        <p className="admin-muted">No slider data found.</p>
      ) : (
        <div className="admin-home-slider-panel">
          <div className="admin-home-slider-panel-header">
            <LayoutGrid size={18} />
            <h2>{activeCollection.title} Categories</h2>
          </div>

          <div className="admin-home-slider-grid">
            {activeCollection.items.map((item) => {
              const key = formKey(activeCollection.key, item.key);
              const form = forms[key] || {};

              return (
                <article key={item.key} className="admin-home-slider-card">
                  <h3>{item.label || item.name}</h3>

                  <div className="admin-home-slider-preview">
                    {form.preview ? (
                      <img src={form.preview} alt={form.name || item.name} />
                    ) : (
                      <div className="admin-home-slider-empty">No image uploaded</div>
                    )}
                  </div>

                  <label>
                    Display Name
                    <input
                      type="text"
                      value={form.name || ""}
                      onChange={(e) =>
                        updateForm(activeCollection.key, item.key, "name", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Description
                    <input
                      type="text"
                      value={form.description || ""}
                      onChange={(e) =>
                        updateForm(
                          activeCollection.key,
                          item.key,
                          "description",
                          e.target.value,
                        )
                      }
                    />
                  </label>

                  <label>
                    Link Path
                    <input
                      type="text"
                      value={form.path || ""}
                      onChange={(e) =>
                        updateForm(activeCollection.key, item.key, "path", e.target.value)
                      }
                      placeholder="/men?sub=premium-panjabi"
                    />
                  </label>

                  <label className="admin-file-label">
                    Upload Image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={(e) =>
                        handleFileChange(
                          activeCollection.key,
                          item.key,
                          e.target.files?.[0],
                        )
                      }
                    />
                    <span className="admin-file-btn">
                      <Upload size={16} />
                      {imageLoadingKey === key ? "Loading..." : "Choose Image from File"}
                    </span>
                  </label>

                  <label>
                    Or Image URL
                    <input
                      type="url"
                      value={form.imageUrl || ""}
                      onChange={(e) =>
                        updateForm(activeCollection.key, item.key, "imageUrl", e.target.value)
                      }
                      placeholder="https://..."
                    />
                  </label>

                  <div className="admin-home-slider-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn-primary"
                      onClick={() => handleSave(activeCollection.key, item.key)}
                      disabled={savingKey === key || imageLoadingKey === key}
                    >
                      <Save size={16} />
                      {savingKey === key ? "Saving..." : "Update Category"}
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary danger"
                      onClick={() => handleResetImage(activeCollection.key, item.key)}
                      disabled={deletingKey === key}
                    >
                      <Trash2 size={16} />
                      {deletingKey === key ? "Resetting..." : "Reset Image"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminHomeSliders;
