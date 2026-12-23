"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import api from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";
import { useToast } from "../../components/ToastProvider";
import { bookingRef, canChange, formatDate, formatPrice, getErrorMessage } from "../../lib/helpers";

const steps = ["Pending", "Confirmed", "In Progress", "Completed"];

function BookingDetails() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    api
      .get(`/bookings/${id}`)
      .then((response) => {
        setBooking(response.data);
      })
      .catch((error) => {
        console.error("Failed to fetch booking:", error);
        setError(getErrorMessage(error, "Booking not found. It may have been removed."));
      });
  }, [id]);

  function cancelBooking() {
    const confirmCancel = window.confirm("Are you sure you want to cancel this booking?");
    if (!confirmCancel) {
      return;
    }

    api
      .patch(`/bookings/${booking.id}`, { status: "Cancelled" })
      .then((response) => {
        setBooking({ ...booking, status: "Cancelled" });
        showToast("Booking cancelled successfully", "success");
      })
      .catch((error) => {
        console.log("error cancelling booking", error);
        showToast("Could not cancel the booking", "error");
      });
  }

  if (error) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-danger">{error}</div>
        <Link href="/track" className="btn btn-dark">
          Track Booking
        </Link>
      </div>
    );
  }

  if (!booking) {
    return <Loader text="Loading booking..." />;
  }

  const currentStep = steps.indexOf(booking.status);

  return (
    <div className="container py-4">
      <Link href={`/track?phone=${booking.phone}`} className="btn btn-outline-dark mb-3">
        <i className="fa-solid fa-arrow-left me-2"></i>
        All My Bookings
      </Link>

      <div className="card shadow-sm details-card">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-4">
            <div>
              <p className="text-muted mb-1">Booking reference</p>
              <h2 className="fw-bold mb-0">{bookingRef(booking.id)}</h2>
            </div>
            <h4>
              <StatusBadge status={booking.status} />
            </h4>
          </div>

          {booking.status === "Cancelled" ? (
            <div className="alert alert-danger">This booking has been cancelled.</div>
          ) : (
            <div className="timeline mb-4">
              {steps.map((step, index) => (
                <div key={step} className={index <= currentStep ? "timeline-step done" : "timeline-step"}>
                  <span className="timeline-dot">
                    {index <= currentStep ? <i className="fa-solid fa-check"></i> : index + 1}
                  </span>
                  <small>{step}</small>
                </div>
              ))}
            </div>
          )}

          <div className="row g-4">
            <div className="col-md-6">
              <h6 className="info-title">Service</h6>
              <div className="info-row">
                <span>Service</span>
                <strong>{booking.serviceName}</strong>
              </div>
              <div className="info-row">
                <span>Category</span>
                <strong>{booking.category}</strong>
              </div>
              <div className="info-row">
                <span>Device</span>
                <strong>{booking.device}</strong>
              </div>
              <div className="info-row">
                <span>Price</span>
                <strong className="text-success">{formatPrice(booking.price)}</strong>
              </div>
            </div>

            <div className="col-md-6">
              <h6 className="info-title">Schedule and Contact</h6>
              <div className="info-row">
                <span>Date</span>
                <strong>{formatDate(booking.date)}</strong>
              </div>
              <div className="info-row">
                <span>Time slot</span>
                <strong>{booking.timeSlot}</strong>
              </div>
              <div className="info-row">
                <span>Type</span>
                <strong>{booking.serviceType}</strong>
              </div>
              <div className="info-row">
                <span>Customer</span>
                <strong>{booking.customerName}</strong>
              </div>
              <div className="info-row">
                <span>Phone</span>
                <strong>{booking.phone}</strong>
              </div>
            </div>
          </div>

          {booking.address && (
            <div className="mt-4">
              <h6 className="info-title">Address</h6>
              <p className="mb-0">{booking.address}</p>
            </div>
          )}

          <div className="mt-4">
            <h6 className="info-title">Problem Description</h6>
            <p className="mb-0">{booking.problem}</p>
          </div>

          {canChange(booking) && (
            <div className="d-flex flex-wrap gap-2 mt-4">
              <Link href={`/edit-booking/${booking.id}`} className="btn btn-warning">
                <i className="fa-solid fa-pen me-2"></i>
                Edit / Reschedule
              </Link>
              <button className="btn btn-outline-danger" onClick={cancelBooking}>
                <i className="fa-solid fa-ban me-2"></i>
                Cancel Booking
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BookingDetails;