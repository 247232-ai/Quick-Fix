"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "../lib/api";
import AdminTabs from "../components/AdminTabs";
import StatusBadge from "../components/StatusBadge";
import Loader from "../components/Loader";
import { STATUSES, bookingRef, formatDate, formatPrice, getErrorMessage } from "../lib/helpers";

function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [servicesCount, setServicesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/bookings", { params: { _sort: "id", _order: "desc" } }), api.get("/services")])
      .then((responses) => {
        setBookings(responses[0].data);
        setServicesCount(responses[1].data.length);
        setLoading(false);
      })
      .catch((error) => {
        console.log("error fetching dashboard data", error);
        setError(getErrorMessage(error, "Could not load the dashboard. Please try again."));
        setLoading(false);
      });
  }, []);

  function countStatus(status) {
    return bookings.filter((booking) => booking.status === status).length;
  }

  // money earned = price of the completed bookings
  const revenue = bookings
    .filter((booking) => booking.status === "Completed")
    .reduce((total, booking) => total + booking.price, 0);

  return (
    <div className="container py-5">
      <h1 className="fw-bold mb-3">Admin Panel</h1>
      <AdminTabs />

      {loading && <Loader text="Loading dashboard..." />}
      {!loading && error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="stat-card">
                <i className="fa-solid fa-calendar-days stat-icon"></i>
                <h3>{bookings.length}</h3>
                <p>Total Bookings</p>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="stat-card">
                <i className="fa-solid fa-hourglass-half stat-icon"></i>
                <h3>{countStatus("Pending")}</h3>
                <p>Pending</p>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="stat-card">
                <i className="fa-solid fa-sack-dollar stat-icon"></i>
                <h3>{formatPrice(revenue)}</h3>
                <p>Revenue (Completed)</p>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="stat-card">
                <i className="fa-solid fa-screwdriver-wrench stat-icon"></i>
                <h3>{servicesCount}</h3>
                <p>Services</p>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card shadow-sm h-100 panel-card">
                <div className="card-body">
                  <h5 className="fw-bold mb-3">Bookings by Status</h5>
                  {STATUSES.map((status) => {
                    const count = countStatus(status);
                    const percent = bookings.length > 0 ? Math.round((count / bookings.length) * 100) : 0;
                    return (
                      <div key={status} className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <StatusBadge status={status} />
                          <span className="fw-semibold">{count}</span>
                        </div>
                        <div className="progress" style={{ height: "8px" }}>
                          <div className="progress-bar" style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card shadow-sm h-100 panel-card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold mb-0">Recent Bookings</h5>
                    <Link href="/admin/bookings" className="btn btn-outline-dark btn-sm">
                      Manage all
                    </Link>
                  </div>

                  {bookings.length === 0 && <p className="text-muted">No bookings yet.</p>}

                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="recent-row">
                      <div>
                        <strong>{bookingRef(booking.id)}</strong> - {booking.customerName}
                        <div className="text-muted small">
                          {booking.serviceName} | {formatDate(booking.date)}
                        </div>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;