
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { API_BASE } from "../api";

import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";

import "../styles/Products.css";

// Fixed list of categories (outside the component, so it isn't
// re-created on every render)
const categories = [
  "Fruits & Vegetables",
  "Dairy",
  "Bakery",
  "Beverages",
  "Pantry",
  "Meat & Poultry",
  "Snacks"
];

function Products() {
  const [search, setSearch] = useState("");
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get all products from the backend
  const getProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/products`);

      setProducts(res.data);
    } catch (err) {
      console.log("Error fetching products:", err);
      setError("Could not load products. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  const categoryIcons = {
    "Fruits & Vegetables": "🥬",
    Dairy: "🥛",
    Bakery: "🥐",
    Beverages: "🥤",
    Pantry: "🫙",
    "Meat & Poultry": "🥩",
    Snacks: "🍫"
  };

  const getCategoryId = (category) => {
    return category
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase().trim();

    return product.name.toLowerCase().includes(searchText);
  });

  useEffect(() => {
    const selectedCategory = searchParams.get("category");

    if (!selectedCategory || !categories.includes(selectedCategory)) {
      return;
    }

    const timer = setTimeout(() => {
      const section = document.getElementById(
        getCategoryId(selectedCategory)
      );

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [searchParams, products]);

  return (
    <div className="products-page">
      <section className="products-hero">
        <div className="container">
          <span className="products-hero-label">
            TAWFEER-SHOP SUPERMARKET
          </span>

          <h1>Explore Our Products</h1>

          <p>
            Discover fresh groceries, everyday essentials,
            and quality products for your shopping list.
          </p>
        </div>
      </section>

      <section className="products-main">
        <div className="container">
          <div className="products-toolbar">
            <div>
              <h2>Shop Your Favorites</h2>
              <p>
                {filteredProducts.length} products available
              </p>
            </div>

            <div className="products-search">
              <SearchBar
                search={search}
                setSearch={setSearch}
              />
            </div>
          </div>

          <nav
            className="products-category-nav"
            aria-label="Product categories"
          >
            {categories.map((category) => (
              <a
                key={category}
                href={`#${getCategoryId(category)}`}
                className="products-category-link"
              >
                <span>{categoryIcons[category]}</span>
                {category}
              </a>
            ))}
          </nav>

          {loading ? (
            <div className="products-empty">
              <h3>Loading products...</h3>
            </div>
          ) : error ? (
            <div className="products-empty">
              <div>⚠️</div>
              <h3>{error}</h3>

              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setError("");
                  setLoading(true);
                  getProducts();
                }}
              >
                Try Again
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="products-empty">
              <div>🔎</div>
              <h3>No products found</h3>
              <p>
                We couldn't find any products matching
                "{search}".
              </p>

              <button
                type="button"
                className="primary-btn"
                onClick={() => setSearch("")}
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="products-sections">
              {categories.map((category) => {
                const categoryProducts = filteredProducts.filter(
                  (product) => product.category === category
                );

                if (categoryProducts.length === 0) {
                  return null;
                }

                return (
                  <section
                    key={category}
                    id={getCategoryId(category)}
                    className="products-category-section"
                  >
                    <div className="products-section-header">
                      <div className="products-section-title">
                        <span className="products-section-icon">
                          {categoryIcons[category]}
                        </span>

                        <div>
                          <h2>{category}</h2>
                          <p>
                            {categoryProducts.length} products
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="products-grid">
                      {categoryProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Products;
