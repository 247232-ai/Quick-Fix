"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import api from "../lib/api";
import StatusBadge from "../components/StatusBadge";
import Loader from "../components/Loader";
import { bookingRef, formatDate, formatPrice, getIcon, getErrorMessage } from "../lib/helpers";

function TrackBookings() {
  // ?phone= is in the url when coming from a booking page, so search it directly
  const urlPhone = useSearchParams().get("phone") || "";

  const [phoneInput, setPhoneInput] = useState(urlPhone);
  const [phone, setPhone] = useState(urlPhone);
  const [attempt, setAttempt] = useState(0); // goes up on every Find click, so the same number loads again
  const [phoneError, setPhoneError] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loadedKey, setLoadedKey] = useState(""); // which search the list on screen belongs to
  const [error, setError] = useState("");

  const queryKey = JSON.stringify([phone, attempt]);
  const loading = phone !== "" && loadedKey !== queryKey;

  // Load the bookings of this phone number
  useEffect(() => {
    if (!phone) return;

    let ignore = false; // true when another search started before this answer arrived

    api
      .get("/bookings", { params: { phone: phone, _sort: "id", _order: "desc" } })
      .then((response) => {
        if (ignore) return;
        setBookings(response.data);
        setError("");
        setLoadedKey(queryKey);
      })
      .catch((error) => {
        if (ignore) return;
        console.log("error fetching bookings", error);
        setError(getErrorMessage(error, "Could not load your bookings. Please try again."));
        setLoadedKey(queryKey);
      });

    return () => {
      ignore = true;
    };
  }, [phone, queryKey]);

  function handleSearch(e) {
    e.preventDefault();

    if (!/^03\d{9}$/.test(phoneInput.trim())) {
      setPhoneError("Enter the phone number you used while booking, like 03001234567");
      return;
    }

    setPhoneError("");
    setPhone(phoneInput.trim());
    setAttempt((count) => count + 1);
  }

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <h1 className="fw-bold">Track Your Booking</h1>
        <p className="text-muted">Enter your phone number to see all your bookings</p>
      </div>

      <form onSubmit={handleSearch} className="track-form mx-auto mb-5">
        <div className="input-group input-group-lg">
          <input
            type="text"
            className={phoneError ? "form-control is-invalid" : "form-control"}
            placeholder="03001234567"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            <i className="fa-solid fa-magnifying-glass me-2"></i>
            Find
          </button>
          <div className="invalid-feedback">{phoneError}</div>
        </div>
      </form>

      {loading && <Loader text="Searching your bookings..." />}
      {!loading && error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && phone && bookings.length === 0 && (
        <div className="alert alert-warning text-center">
          No bookings found for {phone}. Check the number or{" "}
          <Link href="/book">make a new booking</Link>.
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="row g-3">
          {bookings.map((booking) => (
            <div key={booking.id} className="col-lg-6">
              <div className="booking-card">
                <div className="booking-icon">
                  <i className={`fa-solid ${getIcon(booking.category)}`}></i>
                </div>

                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <strong>{bookingRef(booking.id)}</strong>
                    <StatusBadge status={booking.status} />
                  </div>
                  <h6 className="mb-1">{booking.serviceName}</h6>
                  <p className="text-muted small mb-2">
                    <i className="fa-regular fa-calendar me-1"></i>
                    {formatDate(booking.date)}, {booking.timeSlot}
                  </p>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-success">{formatPrice(booking.price)}</span>
                    <Link href={`/bookings/${booking.id}`} className="btn btn-outline-dark btn-sm">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// useSearchParams needs a Suspense around it
function TrackPage() {
  return (
    <Suspense fallback={<Loader text="Loading..." />}>
      <TrackBookings />
    </Suspense>
  );
}

export default TrackPage;
