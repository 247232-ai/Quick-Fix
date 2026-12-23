"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "../lib/api";
import BookingForm from "../components/BookingForm";
import { useToast } from "../components/ToastProvider";
import { bookingRef, getErrorMessage } from "../lib/helpers";

function BookPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [ready, setReady] = useState(false);
  const [serviceId, setServiceId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // read ?service= from the url (coming from a Book Now button)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setServiceId(params.get("service") || "");
    setReady(true);
  }, []);

  function handleBook(data) {
    setSubmitting(true);

    const newBooking = {
      ...data,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    api
      .post("/bookings", newBooking)
      .then((response) => {
        console.log("Added booking:", response.data);
        showToast(`Booking received! Your reference is ${bookingRef(response.data.id)}`, "success");
        router.push(`/bookings/${response.data.id}`);
      })
        .catch((error) => {
        console.log("Error adding booking:", error);
        showToast(error.response?.data?.message || "Could not create the booking. Try again.", "error");
        setSubmitting(false);
      });
  }

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card shadow-sm form-card">
            <div className="card-body p-4">
              <h2 className="fw-bold mb-1">Book a Repair</h2>
              <p className="text-muted mb-4">Fill in the details and we will confirm your booking.</p>

              {ready && (
                <BookingForm
                  defaultServiceId={serviceId}
                  buttonText="Confirm Booking"
                  onSubmit={handleBook}
                  submitting={submitting}
                  cancelHref="/services"
                />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="side-box">
            <h5 className="fw-bold mb-3">Why QuickFix?</h5>
            <p>
              <i className="fa-solid fa-user-check me-2"></i>
              Experienced technicians
            </p>
            <p>
              <i className="fa-solid fa-shield-halved me-2"></i>
              Warranty on every repair
            </p>
            <p>
              <i className="fa-solid fa-house me-2"></i>
              Home visit or shop drop-off
            </p>
            <p className="mb-0">
              <i className="fa-solid fa-location-crosshairs me-2"></i>
              Track your booking online
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookPage;