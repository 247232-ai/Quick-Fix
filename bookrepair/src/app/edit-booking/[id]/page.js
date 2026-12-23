"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "../../lib/api";
import BookingForm from "../../components/BookingForm";
import Loader from "../../components/Loader";
import { useToast } from "../../components/ToastProvider";
import { canChange, bookingRef, getErrorMessage } from "../../lib/helpers";
function EditBooking() {
  const { id } = useParams();
  const router = useRouter();
  const { showToast } = useToast();

  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 1. Fetch the existing booking to pre-fill the form
  useEffect(() => {
    if (!id) return;

    api
      .get(`/bookings/${id}`)
      .then((response) => {
        setBooking(response.data);
      })
      .catch((error) => {
        console.log("Error fetching booking:", error);
        setError(getErrorMessage(error, "Booking not found."));
      });
  }, [id]);

  // 2. Send the updated data when the form is submitted
  function handleUpdate(data) {
    setSubmitting(true);

    // PUT replaces the whole booking, so we keep the old fields (status, createdAt...)
    api
      .put(`/bookings/${id}`, { ...booking, ...data })
      .then((response) => {
        console.log("Updated booking:", response.data);
        showToast("Booking updated successfully!", "success");
        router.push(`/bookings/${id}`);
      })
            .catch((error) => {
        console.log("Error updating booking:", error);
        showToast(error.response?.data?.message || "Could not update the booking. Try again.", "error");
        setSubmitting(false);
      });
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center">{error}</div>
      </div>
    );
  }

  if (!booking) {
    return <Loader text="Loading booking..." />;
  }

  if (!canChange(booking)) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-warning">
          {bookingRef(booking.id)} is {booking.status}, so it can no longer be edited.
        </div>
        <Link href={`/bookings/${booking.id}`} className="btn btn-dark">
          Back to Booking
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="card shadow-sm form-card mx-auto">
        <div className="card-body p-4">
          <h2 className="fw-bold mb-1">Edit Booking</h2>
          <p className="text-muted mb-4">{bookingRef(booking.id)}</p>

          <BookingForm
            initialData={booking}
            buttonText="Save Changes"
            onSubmit={handleUpdate}
            submitting={submitting}
            cancelHref={`/bookings/${booking.id}`}
          />
        </div>
      </div>
    </div>
  );
}
export default EditBooking;