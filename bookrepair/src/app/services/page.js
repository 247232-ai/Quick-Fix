"use client";

import { useState, useEffect } from "react";
import api from "../lib/api";
import ServiceCard from "../components/ServiceCard";
import Loader from "../components/Loader";
import { CATEGORIES, getErrorMessage } from "../lib/helpers";

function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [ready, setReady] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("default");

  // 1. Read ?category= from the url (coming from the home page)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCategory(params.get("category") || "");
    setReady(true);
  }, []);

  // 2. Load the services again whenever the search, category or sort changes
  useEffect(() => {
    if (!ready) return;

    setLoading(true);
    setError("");

    const params = {};
    if (search) {
      params.q = search;
    }
    if (category) {
      params.category = category;
    }
    if (sort !== "default") {
      const parts = sort.split("-");
      params._sort = parts[0];
      params._order = parts[1];
    }

    api
      .get("/services", { params: params })
      .then((response) => {
        setServices(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.log("error fetching services", error);
        setError(getErrorMessage(error, "Could not load the services. Please try again."));
        setLoading(false);
      });
  }, [ready, search, category, sort]);

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput.trim());
  }

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setSort("default");
  }

  return (
    <div className="container py-5">
      <h1 className="text-center fw-bold mb-2">Our Repair Services</h1>
      <p className="text-center text-muted mb-4">Choose a service and book it in a few clicks</p>

      <form onSubmit={handleSearch} className="filter-box mb-3">
        <div className="row g-2">
          <div className="col-12 col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Search services... e.g. screen"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-3">
            <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="default">Sort By</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="duration-asc">Fastest First</option>
            </select>
          </div>

          <div className="col-12 col-md-3 d-flex gap-2">
            <button type="submit" className="btn btn-primary flex-fill">
              <i className="fa-solid fa-magnifying-glass me-2"></i>
              Search
            </button>
            <button type="button" className="btn btn-outline-secondary flex-fill" onClick={resetFilters}>
              Reset
            </button>
          </div>
        </div>
      </form>

      <div className="mb-4">
        <button
          className={category === "" ? "btn btn-dark rounded-pill me-2 mb-2" : "btn btn-outline-dark rounded-pill me-2 mb-2"}
          onClick={() => setCategory("")}
        >
          All
        </button>
        {CATEGORIES.map((item) => (
          <button
            key={item}
            className={category === item ? "btn btn-dark rounded-pill me-2 mb-2" : "btn btn-outline-dark rounded-pill me-2 mb-2"}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && <Loader text="Loading services..." />}
      {!loading && error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && services.length === 0 && (
        <div className="alert alert-warning text-center">
          No services found. Try a different search or reset the filters.
        </div>
      )}

      {!loading && !error && services.length > 0 && (
        <>
          <p className="text-muted">Showing {services.length} services</p>
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {services.map((service) => (
              <div key={service.id} className="col">
                <ServiceCard service={service} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ServicesPage;