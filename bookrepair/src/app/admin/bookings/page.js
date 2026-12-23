"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "../../lib/api";
import AdminTabs from "../../components/AdminTabs";
import Pagination from "../../components/Pagination";
import Loader from "../../components/Loader";
import { useToast } from "../../components/ToastProvider";
import { STATUSES, bookingRef, formatDate, formatPrice, getErrorMessage } from "../../lib/helpers";

const LIMIT = 8;

function AdminBookings() {
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loadedKey, setLoadedKey] = useState(""); // which filters the list on screen belongs to
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);

  const queryKey = JSON.stringify([search, status, sort, page, reload]);
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    let ignore = false; // true when the filters changed before this answer arrived

    const params = { _page: page, _limit: LIMIT };
    if (search) {
      params.q = search;
    }
    if (status) {
      params.status = status;
    }

    if (sort === "newest") {
      params._sort = "id";
      params._order = "desc";
    } else if (sort === "date-asc") {
      params._sort = "date";
      params._order = "asc";
    } else {
      params._sort = "date";
      params._order = "desc";
    }

    api
      .get("/bookings", { params: params })
      .then((response) => {
        if (ignore) return;
        setBookings(response.data);
        setError("");
        // JSON Server sends the total number of results in this header
        setTotal(Number(response.headers["x-total-count"]) || 0);
        setLoadedKey(queryKey);
      })
      .catch((error) => {
        if (ignore) return;
        console.log("error fetching bookings", error);
        setError(getErrorMessage(error, "Could not load the bookings. Please try again."));
        setLoadedKey(queryKey);
      });

    return () => {
      ignore = true;
    };
  }, [search, status, sort, page, queryKey]);

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setSort("newest");
    setPage(1);
  }

  // the admin changes the status straight from the table
  function changeStatus(booking, newStatus) {
    api
      .patch(`/bookings/${booking.id}`, { status: newStatus })
      .then((response) => {
        if (status) {
          // the booking no longer matches the selected status, so load the list again
          if (bookings.length === 1 && page > 1) {
            setPage(page - 1);
          } else {
            setReload((count) => count + 1);
          }
        } else {
          setBookings((current) =>
            current.map((item) => (item.id === booking.id ? { ...item, status: newStatus } : item))
          );
        }
        showToast(`${bookingRef(booking.id)} is now ${newStatus}`, "success");
      })
      .catch((error) => {
        console.log("error changing status", error);
        showToast(getErrorMessage(error, "Could not change the status"), "error");
      });
  }

  function deleteBooking(booking) {
    const confirmDelete = window.confirm(`Delete booking ${bookingRef(booking.id)} of ${booking.customerName}?`);
    if (!confirmDelete) {
      return;
    }

    api
      .delete(`/bookings/${booking.id}`)
      .then((response) => {
        showToast("Booking deleted successfully", "success");
        // if this was the last booking of the page, go one page back
        if (bookings.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          setReload((count) => count + 1);
        }
      })
      .catch((error) => {
        console.log("error deleting booking", error);
        showToast(getErrorMessage(error, "Could not delete the booking"), "error");
      });
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="container py-5">
      <h1 className="fw-bold mb-3">Admin Panel</h1>
      <AdminTabs />

      <form onSubmit={handleSearch} className="filter-box mb-4">
        <div className="row g-2">
          <div className="col-12 col-lg-4">
            <input
              type="text"
              className="form-control"
              placeholder="Search name, phone, service..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="col-6 col-lg-3">
            <select
              className="form-select"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-lg-2">
            <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="date-asc">Date: Earliest</option>
              <option value="date-desc">Date: Latest</option>
            </select>
          </div>

          <div className="col-12 col-lg-3 d-flex gap-2">
            <button type="submit" className="btn btn-primary flex-fill">
              Search
            </button>
            <button type="button" className="btn btn-outline-secondary flex-fill" onClick={resetFilters}>
              Reset
            </button>
          </div>
        </div>
      </form>

      {loading && <Loader text="Loading bookings..." />}
      {!loading && error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && bookings.length === 0 && (
        <div className="alert alert-warning text-center">No bookings found.</div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <>
          <p className="text-muted">{total} bookings found</p>
          <div className="table-responsive admin-table">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Schedule</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="fw-semibold">{bookingRef(booking.id)}</td>
                    <td>
                      {booking.customerName}
                      <div className="text-muted small">{booking.phone}</div>
                    </td>
                    <td>
                      {booking.serviceName}
                      <div className="text-muted small">{booking.serviceType}</div>
                    </td>
                    <td>
                      {formatDate(booking.date)}
                      <div className="text-muted small">{booking.timeSlot}</div>
                    </td>
                    <td>{formatPrice(booking.price)}</td>
                    <td>
                      <select
                        className="form-select form-select-sm status-select"
                        value={booking.status || "Pending"}
                        onChange={(e) => changeStatus(booking, e.target.value)}
                      >
                        {STATUSES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="text-end text-nowrap">
                      <Link href={`/bookings/${booking.id}`} className="btn btn-dark btn-sm me-2">
                        <i className="fa-solid fa-eye"></i>
                      </Link>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteBooking(booking)}>
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!loading && !error && totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      )}
    </div>
  );
}

export default AdminBookings;