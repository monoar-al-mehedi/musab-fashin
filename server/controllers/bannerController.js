import {
  BANNER_KEYS,
  BANNER_LABELS,
  DEFAULT_BANNERS,
} from "../constants/banners.js";
import {
  readBannersData,
  writeBannersData,
  saveBase64Image,
  deleteBannerFile,
} from "../utils/bannerStorage.js";

function normalizeBanner(key, banner) {
  return {
    key,
    label: BANNER_LABELS[key],
    image: banner?.image || "",
    alt: banner?.alt || DEFAULT_BANNERS[key]?.alt || "",
    updatedAt: banner?.updatedAt || null,
  };
}

export async function getAllBanners(_req, res) {
  try {
    const data = readBannersData();
    const banners = BANNER_KEYS.map((key) => normalizeBanner(key, data[key]));
    res.json(banners);
  } catch {
    res.status(500).json({ error: "Failed to fetch banners" });
  }
}

export async function getBannerByKey(req, res) {
  try {
    const { key } = req.params;
    if (!BANNER_KEYS.includes(key)) {
      return res.status(404).json({ error: "Banner not found" });
    }

    const data = readBannersData();
    res.json(normalizeBanner(key, data[key]));
  } catch {
    res.status(500).json({ error: "Failed to fetch banner" });
  }
}

export async function updateBanner(req, res) {
  try {
    const { key } = req.params;
    if (!BANNER_KEYS.includes(key)) {
      return res.status(404).json({ error: "Banner not found" });
    }

    const { alt, imageBase64, imageUrl } = req.body;
    const data = readBannersData();
    const current = data[key] || { ...DEFAULT_BANNERS[key] };
    const next = {
      ...current,
      alt: alt?.trim() || current.alt || DEFAULT_BANNERS[key].alt,
      updatedAt: new Date().toISOString(),
    };

    if (imageBase64) {
      if (current.image?.startsWith("/uploads/banners/")) {
        deleteBannerFile(current.image);
      }
      next.image = saveBase64Image(key, imageBase64);
    } else if (imageUrl?.trim()) {
      if (current.image?.startsWith("/uploads/banners/")) {
        deleteBannerFile(current.image);
      }
      next.image = imageUrl.trim();
    } else if (!current.image) {
      return res.status(400).json({ error: "Please upload an image or provide an image URL" });
    } else {
      next.image = current.image;
    }

    data[key] = next;
    writeBannersData(data);
    res.json(normalizeBanner(key, next));
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update banner" });
  }
}

export async function deleteBanner(req, res) {
  try {
    const { key } = req.params;
    if (!BANNER_KEYS.includes(key)) {
      return res.status(404).json({ error: "Banner not found" });
    }

    const data = readBannersData();
    const current = data[key];

    if (current?.image?.startsWith("/uploads/banners/")) {
      deleteBannerFile(current.image);
    }

    data[key] = {
      alt: DEFAULT_BANNERS[key].alt,
      image: "",
      updatedAt: new Date().toISOString(),
    };

    writeBannersData(data);
    res.json({ success: true, banner: normalizeBanner(key, data[key]) });
  } catch {
    res.status(500).json({ error: "Failed to delete banner" });
  }
}
