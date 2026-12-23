"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "../lib/api";
import { TIME_SLOTS, getToday, formatPrice, getErrorMessage } from "../lib/helpers";

const emptyForm = {
  customerName: "",
  phone: "",
  email: "",
  serviceId: "",
  device: "",
  problem: "",
  serviceType: "Home Visit",
  address: "",
  date: "",
  timeSlot: "",
};

// This form is used by both the Book page and the Edit Booking page
function BookingForm({ initialData, defaultServiceId, buttonText, onSubmit, submitting, cancelHref }) {
  const [form, setForm] = useState(
    initialData
      ? { ...emptyForm, ...initialData, serviceId: String(initialData.serviceId) }
      : { ...emptyForm, serviceId: defaultServiceId || "" }
  );
  const [errors, setErrors] = useState({});
  const [services, setServices] = useState([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api
      .get("/services")
      .then((response) => {
        setServices(response.data);
      })
      .catch((error) => {
        console.log("error fetching services", error);
        setLoadError(getErrorMessage(error, "Could not load the services."));
      });
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  function validate() {
    const newErrors = {};

    if (form.customerName.trim().length < 3) {
      newErrors.customerName = "Name must be at least 3 characters";
    }
    if (!/^03\d{9}$/.test(form.phone.trim())) {
      newErrors.phone = "Enter a valid phone number like 03001234567";
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address";
    }
    if (form.serviceId === "") {
      newErrors.serviceId = "Please select a service";
    }
    if (form.device.trim().length < 2) {
      newErrors.device = "Tell us which device or item needs repair";
    }
    if (form.problem.trim().length < 10) {
      newErrors.problem = "Describe the problem in at least 10 characters";
    }
    if (form.serviceType === "Home Visit" && form.address.trim().length < 8) {
      newErrors.address = "Please enter your full address";
    }
    if (form.date === "") {
      newErrors.date = "Please choose a date";
    } else if (form.date < getToday()) {
      newErrors.date = "The date cannot be in the past";
    }
    if (form.timeSlot === "") {
      newErrors.timeSlot = "Please choose a time slot";
    }

    return newErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const service = services.find((item) => String(item.id) === form.serviceId);
    if (!service) {
      setErrors({ serviceId: "Please select a service" });
      return;
    }

    onSubmit({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      serviceId: service.id,
      serviceName: service.name,
      category: service.category,
      price: service.price,
      device: form.device.trim(),
      problem: form.problem.trim(),
      serviceType: form.serviceType,
      address: form.serviceType === "Home Visit" ? form.address.trim() : "",
      date: form.date,
      timeSlot: form.timeSlot,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {loadError && <div className="alert alert-danger">{loadError}</div>}

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold">Your Name</label>
          <input
            type="text"
            name="customerName"
            className={errors.customerName ? "form-control is-invalid" : "form-control"}
            value={form.customerName}
            onChange={handleChange}
            placeholder="e.g. Ahmed Khan"
          />
          <div className="invalid-feedback">{errors.customerName}</div>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold">Phone Number</label>
          <input
            type="text"
            name="phone"
            className={errors.phone ? "form-control is-invalid" : "form-control"}
            value={form.phone}
            onChange={handleChange}
            placeholder="03001234567"
          />
          <div className="invalid-feedback">{errors.phone}</div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold">Email</label>
          <input
            type="email"
            name="email"
            className={errors.email ? "form-control is-invalid" : "form-control"}
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
          />
          <div className="invalid-feedback">{errors.email}</div>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold">Device / Item</label>
          <input
            type="text"
            name="device"
            className={errors.device ? "form-control is-invalid" : "form-control"}
            value={form.device}
            onChange={handleChange}
            placeholder="e.g. Samsung A52, Haier AC"
          />
          <div className="invalid-feedback">{errors.device}</div>
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold">Service</label>
        <select
          name="serviceId"
          className={errors.serviceId ? "form-select is-invalid" : "form-select"}
          value={form.serviceId}
          onChange={handleChange}
        >
          <option value="">Select a service</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} ({formatPrice(service.price)})
            </option>
          ))}
        </select>
        <div className="invalid-feedback">{errors.serviceId}</div>
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold">Describe the Problem</label>
        <textarea
          name="problem"
          rows="3"
          className={errors.problem ? "form-control is-invalid" : "form-control"}
          value={form.problem}
          onChange={handleChange}
          placeholder="What is going wrong? When did it start?"
        />
        <div className="invalid-feedback">{errors.problem}</div>
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold d-block">How do you want the repair?</label>
        <div className="form-check form-check-inline">
          <input
            type="radio"
            id="homeVisit"
            name="serviceType"
            className="form-check-input"
            value="Home Visit"
            checked={form.serviceType === "Home Visit"}
            onChange={handleChange}
          />
          <label className="form-check-label" htmlFor="homeVisit">
            Home Visit
          </label>
        </div>
        <div className="form-check form-check-inline">
          <input
            type="radio"
            id="dropOff"
            name="serviceType"
            className="form-check-input"
            value="Drop-off at Shop"
            checked={form.serviceType === "Drop-off at Shop"}
            onChange={handleChange}
          />
          <label className="form-check-label" htmlFor="dropOff">
            Drop-off at Shop
          </label>
        </div>
      </div>

      {form.serviceType === "Home Visit" && (
        <div className="mb-3">
          <label className="form-label fw-semibold">Full Address</label>
          <textarea
            name="address"
            rows="2"
            className={errors.address ? "form-control is-invalid" : "form-control"}
            value={form.address}
            onChange={handleChange}
            placeholder="House no, street, area, city"
          />
          <div className="invalid-feedback">{errors.address}</div>
        </div>
      )}

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold">Preferred Date</label>
          <input
            type="date"
            name="date"
            min={getToday()}
            className={errors.date ? "form-control is-invalid" : "form-control"}
            value={form.date}
            onChange={handleChange}
          />
          <div className="invalid-feedback">{errors.date}</div>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold">Time Slot</label>
          <select
            name="timeSlot"
            className={errors.timeSlot ? "form-select is-invalid" : "form-select"}
            value={form.timeSlot}
            onChange={handleChange}
          >
            <option value="">Select a time slot</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          <div className="invalid-feedback">{errors.timeSlot}</div>
        </div>
      </div>

      <div className="d-flex gap-2 mt-2">
        <button type="submit" className="btn btn-primary flex-fill" disabled={submitting}>
          {submitting ? "Please wait..." : buttonText}
        </button>
        <Link href={cancelHref} className="btn btn-secondary flex-fill">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default BookingForm;
