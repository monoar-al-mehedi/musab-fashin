export const COLLECTIONS = {
  men: {
    key: "men",
    label: "Men",
    path: "/men",
    productTypes: ["Man", "Men"],
    sidebarTitle: "Men Collection",
    eyebrow: "Men's Fashion",
    categories: [
      { slug: "polo-t-shirt", label: "Polo T-shirt" },
      { slug: "premium-panjabi", label: "Premium Panjabi" },
      { slug: "luxurious-sherwani", label: "Luxurious Sherwani" },
    ],
  },
  women: {
    key: "women",
    label: "Women",
    path: "/women",
    productTypes: ["Women"],
    sidebarTitle: "Women Collection",
    eyebrow: "Women's Fashion",
    categories: [
      { slug: "abaya", label: "Abaya" },
      { slug: "tops-and-shirts", label: "Tops and Shirts" },
      { slug: "dress-and-dress-set", label: "Dress And Dress Set" },
      { slug: "scarf", label: "Scarf" },
    ],
  },
  kids: {
    key: "kids",
    label: "Kids",
    path: "/kids",
    productTypes: ["Kids"],
    sidebarTitle: "Kids Collection",
    eyebrow: "Kids Fashion",
    categories: [
      { slug: "boys", label: "Boys" },
      { slug: "girls", label: "Girls" },
      { slug: "father-and-son-collection", label: "Father and Son Collection" },
      { slug: "mother-and-daughter-collection", label: "Mother And Daughter Collection" },
    ],
  },
  footwear: {
    key: "footwear",
    label: "Footwear",
    path: "/footwear",
    productTypes: ["Footwear"],
    sidebarTitle: "Footwear Collection",
    eyebrow: "Footwear",
    categories: [
      { slug: "men", label: "Men" },
      { slug: "women", label: "Women" },
      { slug: "girls", label: "Girls" },
    ],
  },
  accessories: {
    key: "accessories",
    label: "Accessories",
    path: "/accessories",
    productTypes: ["Accessories"],
    sidebarTitle: "Accessories Collection",
    eyebrow: "Accessories",
    categories: [
      { slug: "bags", label: "Bags" },
      { slug: "jewelry", label: "Jewelry" },
      { slug: "watches", label: "Watches" },
    ],
  },
};

export const NAV_COLLECTIONS = [
  COLLECTIONS.men,
  COLLECTIONS.women,
  COLLECTIONS.kids,
  COLLECTIONS.footwear,
  COLLECTIONS.accessories,
];

export function getCollectionByPath(pathname) {
  return NAV_COLLECTIONS.find((collection) => collection.path === pathname);
}

export function getCategoryLabel(collection, slug) {
  return collection.categories.find((cat) => cat.slug === slug)?.label || slug;
}

export function isCollectionProduct(product, collection) {
  return collection.productTypes.includes(product.type);
}

export const SUBCATEGORIES_BY_TYPE = Object.fromEntries(
  NAV_COLLECTIONS.flatMap((collection) =>
    collection.productTypes.map((type) => [type, collection.categories]),
  ),
);
