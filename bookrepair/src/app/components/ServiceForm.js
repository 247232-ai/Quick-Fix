"use client";

import { useState } from "react";
import { CATEGORIES } from "../lib/helpers";

// the parent gives this form a different key for add / edit, so it always starts fresh
function ServiceForm({ initialData, buttonText, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    name: initialData ? initialData.name : "",
    category: initialData ? initialData.category : "",
    description: initialData ? initialData.description : "",
    price: initialData ? initialData.price : "",
    duration: initialData ? initialData.duration : "",
    warranty: initialData ? initialData.warranty : "",
  });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    if (form.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }
    if (form.category === "") {
      newErrors.category = "Please select a category";
    }
    if (form.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }
    if (form.price === "" || Number(form.price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    }
    if (form.duration === "" || Number(form.duration) <= 0) {
      newErrors.duration = "Duration must be greater than 0";
    }
    if (form.warranty === "" || Number(form.warranty) < 0) {
      newErrors.warranty = "Warranty cannot be negative";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    onSubmit({
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      duration: Number(form.duration),
      warranty: Number(form.warranty),
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label fw-semibold">Service Name</label>
          <input
            type="text"
            name="name"
            className={errors.name ? "form-control is-invalid" : "form-control"}
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Mobile Screen Replacement"
          />
          <div className="invalid-feedback">{errors.name}</div>
        </div>

        <div className="col-md-6">
          <label className="form-label fw-semibold">Category</label>
          <select
            name="category"
            className={errors.category ? "form-select is-invalid" : "form-select"}
            value={form.category}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <div className="invalid-feedback">{errors.category}</div>
        </div>

        <div className="col-12">
          <label className="form-label fw-semibold">Description</label>
          <textarea
            name="description"
            rows="2"
            className={errors.description ? "form-control is-invalid" : "form-control"}
            value={form.description}
            onChange={handleChange}
            placeholder="What does this service include?"
          />
          <div className="invalid-feedback">{errors.description}</div>
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold">Price (Rs)</label>
          <input
            type="number"
            name="price"
            className={errors.price ? "form-control is-invalid" : "form-control"}
            value={form.price}
            onChange={handleChange}
            placeholder="0"
          />
          <div className="invalid-feedback">{errors.price}</div>
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold">Duration (minutes)</label>
          <input
            type="number"
            name="duration"
            className={errors.duration ? "form-control is-invalid" : "form-control"}
            value={form.duration}
            onChange={handleChange}
            placeholder="60"
          />
          <div className="invalid-feedback">{errors.duration}</div>
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold">Warranty (days)</label>
          <input
            type="number"
            name="warranty"
            className={errors.warranty ? "form-control is-invalid" : "form-control"}
            value={form.warranty}
            onChange={handleChange}
            placeholder="30"
          />
          <div className="invalid-feedback">{errors.warranty}</div>
        </div>
      </div>

      <div className="d-flex gap-2 mt-4">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Please wait..." : buttonText}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ServiceForm;
