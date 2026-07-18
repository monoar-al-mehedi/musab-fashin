import { useEffect, useState } from "react";

import { Link, useNavigate, useParams } from "react-router-dom";

import { ArrowLeft, Save, Upload, X } from "lucide-react";

import { adminApi } from "../api/adminApi";

import { COLOR_OPTIONS, PRODUCT_TYPES, SIZES } from "../constants/shopFilters";

import { SUBCATEGORIES_BY_TYPE } from "../constants/collections";

import "../styles/AdminProductForm.css";



const emptyForm = {

  name: "",

  price: "",

  details: "",

  inStock: true,

  type: "Man",

  subCategory: "polo-t-shirt",

  sizes: [],

  colors: [],

};



function getDefaultSubCategory(type) {

  return SUBCATEGORIES_BY_TYPE[type]?.[0]?.slug || "";

}



function createLocalId() {

  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

}



function AdminProductForm() {

  const { id } = useParams();

  const isEdit = Boolean(id);

  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);

  const [mainImagePreview, setMainImagePreview] = useState("");

  const [mainImageBase64, setMainImageBase64] = useState("");

  const [existingExtraImages, setExistingExtraImages] = useState([]);

  const [newExtraImages, setNewExtraImages] = useState([]);

  const [removedExtraImages, setRemovedExtraImages] = useState([]);

  const [imageLoading, setImageLoading] = useState(false);

  const [extraImageLoading, setExtraImageLoading] = useState(false);

  const [loading, setLoading] = useState(isEdit);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");



  useEffect(() => {

    if (!isEdit) return;



    adminApi

      .getProduct(id)

      .then((product) => {

        setForm({

          name: product.name || "",

          price: String(product.price ?? ""),

          details: product.details || "",

          inStock: product.inStock ?? true,

          type: product.type || "Man",

          subCategory: product.subCategory || getDefaultSubCategory(product.type || "Man"),

          sizes: product.sizes || [],

          colors: product.colors || [],

        });

        setMainImagePreview(product.image || "");

        setMainImageBase64("");

        setExistingExtraImages(product.images || []);

        setNewExtraImages([]);

        setRemovedExtraImages([]);

      })

      .catch((err) => setError(err.message))

      .finally(() => setLoading(false));

  }, [id, isEdit]);



  function updateField(field, value) {

    setForm((prev) => {

      const next = { ...prev, [field]: value };

      if (field === "type") {

        next.subCategory = getDefaultSubCategory(value);

      }

      return next;

    });

  }



  function toggleArrayItem(field, value) {

    setForm((prev) => {

      const current = prev[field];

      const next = current.includes(value)

        ? current.filter((item) => item !== value)

        : [...current, value];

      return { ...prev, [field]: next };

    });

  }



  function readImageFile(file) {

    return new Promise((resolve, reject) => {

      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);

      reader.onerror = () => reject(new Error("Failed to read image file"));

      reader.readAsDataURL(file);

    });

  }



  async function handleMainImageChange(file) {

    if (!file) return;



    setImageLoading(true);

    setError("");



    try {

      const dataUrl = await readImageFile(file);

      setMainImageBase64(dataUrl);

      setMainImagePreview(dataUrl);

    } catch (err) {

      setError(err.message || "Failed to load image");

    } finally {

      setImageLoading(false);

    }

  }



  async function handleExtraImagesChange(fileList) {

    const files = Array.from(fileList || []);

    if (files.length === 0) return;



    setExtraImageLoading(true);

    setError("");



    try {

      const loaded = await Promise.all(
        files.map(async (file) => {
          const dataUrl = await readImageFile(file);
          return {
            id: createLocalId(),
            preview: dataUrl,
            base64: dataUrl,
          };
        }),
      );

      setNewExtraImages((prev) => [...prev, ...loaded]);

    } catch (err) {

      setError(err.message || "Failed to load extra images");

    } finally {

      setExtraImageLoading(false);

    }

  }



  function removeExistingExtraImage(imagePath) {

    setExistingExtraImages((prev) => prev.filter((item) => item !== imagePath));

    setRemovedExtraImages((prev) => [...prev, imagePath]);

  }



  function removeNewExtraImage(localId) {

    setNewExtraImages((prev) => prev.filter((item) => item.id !== localId));

  }



  async function handleSubmit(e) {

    e.preventDefault();

    setError("");



    if (imageLoading || extraImageLoading) {

      setError("Please wait for the images to finish loading");

      return;

    }



    const hasMainImage = Boolean(mainImageBase64 || (isEdit && mainImagePreview));

    if (!hasMainImage) {

      setError("Please upload a main product image");

      return;

    }



    setSaving(true);



    const payload = {

      name: form.name.trim(),

      price: Number(form.price),

      imageBase64: mainImageBase64 || undefined,

      images: existingExtraImages,

      imagesBase64: newExtraImages.map((item) => item.base64),

      removedImages: removedExtraImages,

      details: form.details.trim(),

      inStock: form.inStock,

      type: form.type,

      subCategory: SUBCATEGORIES_BY_TYPE[form.type] ? form.subCategory : "",

      sizes: form.sizes,

      colors: form.colors,

    };



    try {

      if (isEdit) {

        await adminApi.updateProduct(id, payload);

      } else {

        await adminApi.createProduct(payload);

      }

      navigate("/products");

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);

    }

  }



  if (loading) {

    return (

      <div className="admin-page">

        <p className="admin-muted">Loading product...</p>

      </div>

    );

  }



  const hasExtraImages = existingExtraImages.length > 0 || newExtraImages.length > 0;



  return (

    <div className="admin-page">

      <header className="admin-page-header">

        <div>

          <Link to="/products" className="admin-back-link">

            <ArrowLeft size={16} />

            Back to Products

          </Link>

          <h1>{isEdit ? "Edit Product" : "Add Product"}</h1>

          <p>{isEdit ? "Update product details" : "Create a new product for your store"}</p>

        </div>

      </header>



      {error && <div className="admin-error-banner">{error}</div>}



      <form className="admin-form" onSubmit={handleSubmit}>

        <div className="admin-form-grid">

          <label>

            Product Name *

            <input

              type="text"

              value={form.name}

              onChange={(e) => updateField("name", e.target.value)}

              required

            />

          </label>



          <label>

            Price ($) *

            <input

              type="number"

              min="0"

              step="0.01"

              value={form.price}

              onChange={(e) => updateField("price", e.target.value)}

              required

            />

          </label>



          <label>

            Category / Type *

            <select

              value={form.type}

              onChange={(e) => updateField("type", e.target.value)}

              required

            >

              {PRODUCT_TYPES.map((type) => (

                <option key={type} value={type}>

                  {type}

                </option>

              ))}

            </select>

          </label>



          {SUBCATEGORIES_BY_TYPE[form.type] && (

            <label>

              Subcategory *

              <select

                value={form.subCategory}

                onChange={(e) => updateField("subCategory", e.target.value)}

                required

              >

                {SUBCATEGORIES_BY_TYPE[form.type].map((category) => (

                  <option key={category.slug} value={category.slug}>

                    {category.label}

                  </option>

                ))}

              </select>

            </label>

          )}



          <label className="admin-checkbox-label">

            <input

              type="checkbox"

              checked={form.inStock}

              onChange={(e) => updateField("inStock", e.target.checked)}

            />

            In Stock

          </label>



          <div className="admin-full-width admin-image-section">

            <p className="admin-image-section-title">Main Product Image *</p>

            <label className="admin-file-label">

              <input

                type="file"

                accept="image/png,image/jpeg,image/jpg,image/webp"

                onChange={(e) => handleMainImageChange(e.target.files?.[0])}

              />

              <span className="admin-file-btn">

                <Upload size={16} />

                {imageLoading ? "Loading image..." : "Upload Main Image"}

              </span>

            </label>

            {mainImagePreview && (

              <div className="admin-image-preview admin-main-image-preview">

                <img src={mainImagePreview} alt="Main product preview" />

              </div>

            )}

          </div>



          <div className="admin-full-width admin-image-section">

            <p className="admin-image-section-title">Additional Images (Optional)</p>

            <p className="admin-image-section-note">

              Upload extra gallery images if you want more views on the product page.

            </p>

            <label className="admin-file-label">

              <input

                type="file"

                accept="image/png,image/jpeg,image/jpg,image/webp"

                multiple

                onChange={(e) => handleExtraImagesChange(e.target.files)}

              />

              <span className="admin-file-btn">

                <Upload size={16} />

                {extraImageLoading ? "Loading images..." : "Upload More Images"}

              </span>

            </label>



            {hasExtraImages && (

              <div className="admin-image-gallery">

                {existingExtraImages.map((imagePath) => (

                  <div key={imagePath} className="admin-image-gallery-item">

                    <img src={imagePath} alt="Existing product gallery" />

                    <button

                      type="button"

                      className="admin-image-remove-btn"

                      onClick={() => removeExistingExtraImage(imagePath)}

                      aria-label="Remove image"

                    >

                      <X size={14} />

                    </button>

                  </div>

                ))}

                {newExtraImages.map((item) => (

                  <div key={item.id} className="admin-image-gallery-item">

                    <img src={item.preview} alt="New product gallery preview" />

                    <button

                      type="button"

                      className="admin-image-remove-btn"

                      onClick={() => removeNewExtraImage(item.id)}

                      aria-label="Remove image"

                    >

                      <X size={14} />

                    </button>

                  </div>

                ))}

              </div>

            )}

          </div>



          <label className="admin-full-width">

            Description

            <textarea

              rows={4}

              value={form.details}

              onChange={(e) => updateField("details", e.target.value)}

              placeholder="Product details..."

            />

          </label>

        </div>



        <fieldset className="admin-fieldset">

          <legend>Sizes</legend>

          <div className="admin-chip-group">

            {SIZES.map((size) => (

              <label key={size} className="admin-chip">

                <input

                  type="checkbox"

                  checked={form.sizes.includes(size)}

                  onChange={() => toggleArrayItem("sizes", size)}

                />

                {size}

              </label>

            ))}

          </div>

        </fieldset>



        <fieldset className="admin-fieldset">

          <legend>Colors</legend>

          <div className="admin-chip-group">

            {COLOR_OPTIONS.map((color) => (

              <label key={color.name} className="admin-chip">

                <input

                  type="checkbox"

                  checked={form.colors.includes(color.name)}

                  onChange={() => toggleArrayItem("colors", color.name)}

                />

                <span

                  className="admin-color-dot"

                  style={{ backgroundColor: color.hex }}

                />

                {color.name}

              </label>

            ))}

          </div>

        </fieldset>



        <div className="admin-form-actions">

          <Link to="/products" className="admin-btn admin-btn-secondary">

            Cancel

          </Link>

          <button

            type="submit"

            className="admin-btn admin-btn-primary"

            disabled={saving || imageLoading || extraImageLoading}

          >

            <Save size={18} />

            {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}

          </button>

        </div>

      </form>

    </div>

  );

}



export default AdminProductForm;


