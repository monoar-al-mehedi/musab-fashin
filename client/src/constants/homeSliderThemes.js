export const HOME_SLIDER_THEMES = {
  menswear: {
    variant: "menswear",
    accent: "#8b5e3c",
    bg: "linear-gradient(180deg, #faf8f5 0%, #f3ede6 100%)",
    cardStyle: "portrait",
  },
  womenswear: {
    variant: "womenswear",
    accent: "#9d5c74",
    bg: "linear-gradient(180deg, #fff7f9 0%, #f8eef2 100%)",
    cardStyle: "portrait-soft",
  },
  kidswear: {
    variant: "kidswear",
    accent: "#4f8fd9",
    bg: "linear-gradient(180deg, #f4faff 0%, #eaf4ff 100%)",
    cardStyle: "playful",
  },
  footwear: {
    variant: "footwear",
    accent: "#2f3438",
    bg: "linear-gradient(180deg, #f5f5f5 0%, #ececec 100%)",
    cardStyle: "landscape",
  },
  accessories: {
    variant: "accessories",
    accent: "#b8860b",
    bg: "linear-gradient(180deg, #fffdf7 0%, #f7f0df 100%)",
    cardStyle: "luxury",
  },
};

export const FALLBACK_HOME_SLIDERS = [
  {
    key: "menswear",
    title: "Menswear",
    eyebrow: "Curated Collection",
    path: "/men",
    items: [
      {
        key: "panjabi",
        name: "Panjabi",
        description: "Premium cotton & silk panjabi",
        path: "/men?sub=premium-panjabi",
        image:
          "https://images.unsplash.com/photo-1594938291220-94cf1886be38?w=900&q=80",
      },
      {
        key: "sherwani",
        name: "Sherwani",
        description: "Luxurious wedding sherwani",
        path: "/men?sub=luxurious-sherwani",
        image:
          "https://images.unsplash.com/photo-1617137968427-85924c800a06?w=900&q=80",
      },
      {
        key: "waistcoats",
        name: "Waistcoats",
        description: "Elegant formal waistcoats",
        path: "/men",
        image:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80",
      },
      {
        key: "kabli",
        name: "Kabli",
        description: "Classic kabli sets",
        path: "/men",
        image:
          "https://images.unsplash.com/photo-1618399309161-3a63d222c2e1?w=900&q=80",
      },
    ],
  },
  {
    key: "womenswear",
    title: "Womenswear",
    eyebrow: "Elegant Styles",
    path: "/women",
    items: [
      {
        key: "abaya",
        name: "Abaya",
        description: "Modest and elegant abaya collection",
        path: "/women?sub=abaya",
        image:
          "https://images.unsplash.com/photo-1483985988350-763728e3685b?w=900&q=80",
      },
      {
        key: "tops-and-shirts",
        name: "Tops & Shirts",
        description: "Stylish tops and shirts",
        path: "/women?sub=tops-and-shirts",
        image:
          "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=900&q=80",
      },
      {
        key: "dress-and-dress-set",
        name: "Dress & Dress Set",
        description: "Beautiful dresses and sets",
        path: "/women?sub=dress-and-dress-set",
        image:
          "https://images.unsplash.com/photo-1595777457583-95e059581581?w=900&q=80",
      },
      {
        key: "scarf",
        name: "Scarf",
        description: "Soft scarves to complete your look",
        path: "/women?sub=scarf",
        image:
          "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=900&q=80",
      },
    ],
  },
  {
    key: "kidswear",
    title: "Kidswear",
    eyebrow: "Little Fashion",
    path: "/kids",
    items: [
      {
        key: "boys",
        name: "Boys",
        description: "Trendy outfits for boys",
        path: "/kids?sub=boys",
        image:
          "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=900&q=80",
      },
      {
        key: "girls",
        name: "Girls",
        description: "Cute and comfy girls collection",
        path: "/kids?sub=girls",
        image:
          "https://images.unsplash.com/photo-1519238263530-9822fac66379?w=900&q=80",
      },
      {
        key: "father-and-son",
        name: "Father & Son",
        description: "Matching father and son sets",
        path: "/kids?sub=father-and-son-collection",
        image:
          "https://images.unsplash.com/photo-1519457431-44cbb9246929?w=900&q=80",
      },
      {
        key: "mother-and-daughter",
        name: "Mother & Daughter",
        description: "Beautiful mother and daughter pairs",
        path: "/kids?sub=mother-and-daughter-collection",
        image:
          "https://images.unsplash.com/photo-1515488042361-ee00e9450b6f?w=900&q=80",
      },
    ],
  },
  {
    key: "footwear",
    title: "Footwear",
    eyebrow: "Step In Style",
    path: "/footwear",
    items: [
      {
        key: "men",
        name: "Men",
        description: "Classic and modern men's footwear",
        path: "/footwear?sub=men",
        image:
          "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900&q=80",
      },
      {
        key: "women",
        name: "Women",
        description: "Stylish heels, flats and sandals",
        path: "/footwear?sub=women",
        image:
          "https://images.unsplash.com/photo-1543163521-1bf539c55dd1?w=900&q=80",
      },
      {
        key: "girls",
        name: "Girls",
        description: "Comfortable shoes for girls",
        path: "/footwear?sub=girls",
        image:
          "https://images.unsplash.com/photo-1515347619252-60b6bfb4cca4?w=900&q=80",
      },
    ],
  },
  {
    key: "accessories",
    title: "Accessories",
    eyebrow: "Finishing Touch",
    path: "/accessories",
    items: [
      {
        key: "bags",
        name: "Bags",
        description: "Handbags, clutches and totes",
        path: "/accessories?sub=bags",
        image:
          "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80",
      },
      {
        key: "jewelry",
        name: "Jewelry",
        description: "Necklaces, rings and elegant pieces",
        path: "/accessories?sub=jewelry",
        image:
          "https://images.unsplash.com/photo-1515562141203-7a88fb7ce338?w=900&q=80",
      },
      {
        key: "watches",
        name: "Watches",
        description: "Premium watches for every style",
        path: "/accessories?sub=watches",
        image:
          "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=900&q=80",
      },
    ],
  },
];
