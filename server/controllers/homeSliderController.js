import {
  HOME_SLIDER_COLLECTIONS,
  HOME_SLIDER_META,
  DEFAULT_HOME_SLIDERS,
  getCollectionItemKeys,
} from "../constants/homeSliders.js";
import {
  readHomeSlidersData,
  writeHomeSlidersData,
  saveBase64Image,
  deleteSliderImageFile,
} from "../utils/homeSliderStorage.js";

function normalizeItem(collectionKey, itemKey, item) {
  const defaults = DEFAULT_HOME_SLIDERS[collectionKey][itemKey];
  return {
    key: itemKey,
    label: defaults.name,
    name: item?.name || defaults.name,
    description: item?.description || defaults.description,
    path: item?.path || defaults.path,
    image: item?.image || defaults.image,
    updatedAt: item?.updatedAt || null,
  };
}

function normalizeCollection(collectionKey, collectionData) {
  const meta = HOME_SLIDER_META[collectionKey];
  const itemKeys = getCollectionItemKeys(collectionKey);

  return {
    key: collectionKey,
    label: meta.label,
    title: meta.title,
    eyebrow: meta.eyebrow,
    path: meta.path,
    items: itemKeys.map((itemKey) =>
      normalizeItem(collectionKey, itemKey, collectionData[itemKey]),
    ),
  };
}

export async function getAllHomeSliders(_req, res) {
  try {
    const data = readHomeSlidersData();
    const collections = HOME_SLIDER_COLLECTIONS.map((key) =>
      normalizeCollection(key, data[key]),
    );
    res.json(collections);
  } catch {
    res.status(500).json({ error: "Failed to fetch home sliders" });
  }
}

export async function getHomeSliderCollection(req, res) {
  try {
    const { collectionKey } = req.params;
    if (!HOME_SLIDER_COLLECTIONS.includes(collectionKey)) {
      return res.status(404).json({ error: "Slider collection not found" });
    }

    const data = readHomeSlidersData();
    res.json(normalizeCollection(collectionKey, data[collectionKey]));
  } catch {
    res.status(500).json({ error: "Failed to fetch slider collection" });
  }
}

export async function updateHomeSliderItem(req, res) {
  try {
    const { collectionKey, itemKey } = req.params;
    if (!HOME_SLIDER_COLLECTIONS.includes(collectionKey)) {
      return res.status(404).json({ error: "Slider collection not found" });
    }

    const itemKeys = getCollectionItemKeys(collectionKey);
    if (!itemKeys.includes(itemKey)) {
      return res.status(404).json({ error: "Slider item not found" });
    }

    const { name, description, path, imageBase64, imageUrl } = req.body;
    const data = readHomeSlidersData();
    const current = data[collectionKey][itemKey] || {
      ...DEFAULT_HOME_SLIDERS[collectionKey][itemKey],
    };
    const defaults = DEFAULT_HOME_SLIDERS[collectionKey][itemKey];

    const next = {
      ...current,
      name: name?.trim() || current.name || defaults.name,
      description: description?.trim() || current.description || defaults.description,
      path: path?.trim() || current.path || defaults.path,
      updatedAt: new Date().toISOString(),
    };

    if (imageBase64) {
      if (current.image?.startsWith("/uploads/home-sliders/")) {
        deleteSliderImageFile(current.image);
      }
      next.image = saveBase64Image(collectionKey, itemKey, imageBase64);
    } else if (imageUrl?.trim()) {
      if (current.image?.startsWith("/uploads/home-sliders/")) {
        deleteSliderImageFile(current.image);
      }
      next.image = imageUrl.trim();
    } else if (!current.image) {
      next.image = defaults.image;
    } else {
      next.image = current.image;
    }

    data[collectionKey][itemKey] = next;
    writeHomeSlidersData(data);
    res.json(normalizeItem(collectionKey, itemKey, next));
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update slider item" });
  }
}

export async function deleteHomeSliderImage(req, res) {
  try {
    const { collectionKey, itemKey } = req.params;
    if (!HOME_SLIDER_COLLECTIONS.includes(collectionKey)) {
      return res.status(404).json({ error: "Slider collection not found" });
    }

    const itemKeys = getCollectionItemKeys(collectionKey);
    if (!itemKeys.includes(itemKey)) {
      return res.status(404).json({ error: "Slider item not found" });
    }

    const data = readHomeSlidersData();
    const current = data[collectionKey][itemKey];
    const defaults = DEFAULT_HOME_SLIDERS[collectionKey][itemKey];

    if (current?.image?.startsWith("/uploads/home-sliders/")) {
      deleteSliderImageFile(current.image);
    }

    data[collectionKey][itemKey] = {
      ...defaults,
      ...(current || {}),
      image: defaults.image,
      updatedAt: new Date().toISOString(),
    };

    writeHomeSlidersData(data);
    res.json({
      success: true,
      item: normalizeItem(collectionKey, itemKey, data[collectionKey][itemKey]),
    });
  } catch {
    res.status(500).json({ error: "Failed to reset slider image" });
  }
}
