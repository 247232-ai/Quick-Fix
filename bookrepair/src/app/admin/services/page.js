"use client";

import { useState, useEffect } from "react";
import api from "../../lib/api";
import AdminTabs from "../../components/AdminTabs";
import ServiceForm from "../../components/ServiceForm";
import Loader from "../../components/Loader";
import { useToast } from "../../components/ToastProvider";
import { getIcon, formatPrice, getErrorMessage } from "../../lib/helpers";

function AdminServices() {
  const { showToast } = useToast();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // the service being edited (or null for add mode)
  const [submitting, setSubmitting] = useState(false);
  const [addedCount, setAddedCount] = useState(0); // changes the form key, so it is empty after adding

  useEffect(() => {
    api
      .get("/services")
      .then((response) => {
        setServices(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.log("error fetching services", error);
        setError(getErrorMessage(error, "Could not load the services. Please try again."));
        setLoading(false);
      });
  }, []);

  // add or update, depending on the mode
  function handleSave(data) {
    setSubmitting(true);

    if (editing) {
      api
        .put(`/services/${editing.id}`, { ...editing, ...data })
        .then((response) => {
          setServices((current) => current.map((item) => (item.id === editing.id ? response.data : item)));
          showToast("Service updated successfully!", "success");
          setEditing(null);
          setSubmitting(false);
        })
        .catch((error) => {
          console.log("error updating service", error);
          showToast(getErrorMessage(error, "Could not update the service"), "error");
          setSubmitting(false);
        });
      return;
    }

    api
      .post("/services", data)
      .then((response) => {
        setServices((current) => [...current, response.data]);
        setAddedCount((count) => count + 1);
        showToast("Service added successfully!", "success");
        setSubmitting(false);
      })
      .catch((error) => {
        console.log("error adding service", error);
        showToast(getErrorMessage(error, "Could not add the service"), "error");
        setSubmitting(false);
      });
  }

  function startEdit(service) {
    setEditing(service);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteService(service) {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${service.name}"?`);
    if (!confirmDelete) {
      return;
    }

    api
      .delete(`/services/${service.id}`)
      .then((response) => {
        setServices((current) => current.filter((item) => item.id !== service.id));
        // close the edit form if this service was open in it
        setEditing((current) => (current?.id === service.id ? null : current));
        showToast("Service deleted successfully", "success");
      })
      .catch((error) => {
        console.log("error deleting service", error);
        showToast(getErrorMessage(error, "Could not delete the service"), "error");
      });
  }

  return (
    <div className="container py-5">
      <h1 className="fw-bold mb-3">Admin Panel</h1>
      <AdminTabs />

      <div className="card shadow-sm mb-4 panel-card">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">{editing ? `Edit Service: ${editing.name}` : "Add New Service"}</h5>
          <ServiceForm
            key={editing ? `edit-${editing.id}` : `new-${addedCount}`}
            initialData={editing}
            buttonText={editing ? "Save Changes" : "Add Service"}
            onSubmit={handleSave}
            onCancel={editing ? () => setEditing(null) : null}
            submitting={submitting}
          />
        </div>
      </div>

      {loading && <Loader text="Loading services..." />}
      {!loading && error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && services.length === 0 && (
        <div className="alert alert-warning text-center">No services found.</div>
      )}

      {!loading && !error && services.length > 0 && (
        <div className="table-responsive admin-table">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Service</th>
                <th>Category</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Warranty</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}>
                  <td>{service.id}</td>
                  <td>
                    <i className={`fa-solid ${getIcon(service.category)} me-2 text-primary`}></i>
                    {service.name}
                  </td>
                  <td>{service.category}</td>
                  <td>{formatPrice(service.price)}</td>
                  <td>{service.duration} min</td>
                  <td>{service.warranty} days</td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-warning btn-sm me-2" onClick={() => startEdit(service)}>
                      <i className="fa-solid fa-pen"></i>
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteService(service)}>
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminServices;