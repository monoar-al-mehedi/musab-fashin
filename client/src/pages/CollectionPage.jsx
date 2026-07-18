import { useEffect, useMemo, useState } from "react";

import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";

import { getCategoryLabel, isCollectionProduct } from "../constants/collections";

import "../styles/pages/CollectionPage.css";



function CollectionPage({ collection }) {

  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);

  const [banner, setBanner] = useState(null);

  const [loading, setLoading] = useState(true);



  const activeSub = searchParams.get("sub") || collection.categories[0].slug;



  useEffect(() => {

    fetch(`/api/banners/${collection.key}`)

      .then((res) => (res.ok ? res.json() : null))

      .then((data) => setBanner(data))

      .catch(() => setBanner(null));

  }, [collection.key]);



  useEffect(() => {

    fetch("/api/products")

      .then((res) => res.json())

      .then((data) =>

        data.map((product) => ({

          ...product,

          id: product.id || product._id,

        })),

      )

      .then((data) => setProducts(data.filter((p) => isCollectionProduct(p, collection))))

      .catch(() => setProducts([]))

      .finally(() => setLoading(false));

  }, [collection]);



  const filteredProducts = useMemo(

    () => products.filter((product) => product.subCategory === activeSub),

    [products, activeSub],

  );



  function selectCategory(slug) {

    setSearchParams({ sub: slug });

  }



  return (

    <section className="collection-page">

      {banner?.image && (

        <div className="collection-banner">

          <img

            src={banner.image}

            alt={banner.alt || `${collection.label} banner`}

            className="collection-banner-image"

          />

        </div>

      )}



      <div className="collection-layout">

        <aside className="collection-sidebar">

          <p className="collection-sidebar-label">{collection.sidebarTitle}</p>

          <h1>Shop by Category</h1>

          <ul className="collection-category-list">

            {collection.categories.map((category) => (

              <li key={category.slug}>

                <button

                  type="button"

                  className={

                    activeSub === category.slug

                      ? "collection-category-btn active"

                      : "collection-category-btn"

                  }

                  onClick={() => selectCategory(category.slug)}

                >

                  {category.label}

                </button>

              </li>

            ))}

          </ul>

        </aside>



        <div className="collection-products-panel">

          <header className="collection-products-header">

            <div>

              <p className="collection-products-eyebrow">{collection.eyebrow}</p>

              <h2>{getCategoryLabel(collection, activeSub)}</h2>

            </div>

            <span className="collection-products-count">

              {loading ? "..." : `${filteredProducts.length} product(s)`}

            </span>

          </header>



          {loading ? (

            <p className="collection-status">Loading products...</p>

          ) : filteredProducts.length === 0 ? (

            <p className="collection-status">No products found in this category.</p>

          ) : (

            <div className="collection-product-grid">

              {filteredProducts.map((product) => (

                <ProductCard key={product.id} product={product} />

              ))}

            </div>

          )}

        </div>

      </div>

    </section>

  );

}



export default CollectionPage;


