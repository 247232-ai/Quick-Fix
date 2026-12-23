"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "./lib/api";
import ServiceCard from "./components/ServiceCard";
import Loader from "./components/Loader";
import { CATEGORIES, getIcon, getErrorMessage } from "./lib/helpers";

function Home() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // both requests are used for the numbers and the popular services
    Promise.all([api.get("/services"), api.get("/bookings")])
      .then((responses) => {
        setServices(responses[0].data);
        setBookings(responses[1].data);
        setLoading(false);
      })
      .catch((error) => {
        console.log("error fetching home data", error);
        setError(getErrorMessage(error, "Could not load data. Please try again."));
        setLoading(false);
      });
  }, []);

  const completed = bookings.filter((booking) => booking.status === "Completed").length;

  return (
    <div>
      <section className="hero text-center">
        <div className="container">
          <span className="hero-tag">Trusted technicians, one click away</span>
          <h1 className="display-4 fw-bold mt-3">Broken something? Book the fix online.</h1>
          <p className="lead mb-4">
            Phones, laptops, AC, plumbing and electrical repairs at your door or in our shop.
          </p>

          <Link href="/book" className="btn btn-warning btn-lg me-2 mb-2 fw-semibold">
            <i className="fa-regular fa-calendar-check me-2"></i>
            Book a Repair
          </Link>
          <Link href="/track" className="btn btn-outline-light btn-lg mb-2">
            Track Booking
          </Link>
        </div>
      </section>

      <div className="container py-5">
        {loading && <Loader text="Loading..." />}
        {error && <div className="alert alert-danger">{error}</div>}

        {!loading && !error && (
          <>
            <div className="row g-3 text-center mb-5">
              <div className="col-md-4">
                <div className="stat-card">
                  <i className="fa-solid fa-screwdriver-wrench stat-icon"></i>
                  <h3>{services.length}</h3>
                  <p>Repair Services</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="stat-card">
                  <i className="fa-solid fa-calendar-days stat-icon"></i>
                  <h3>{bookings.length}</h3>
                  <p>Bookings Made</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="stat-card">
                  <i className="fa-solid fa-circle-check stat-icon"></i>
                  <h3>{completed}</h3>
                  <p>Repairs Completed</p>
                </div>
              </div>
            </div>

            <h2 className="section-title">Browse by Category</h2>
            <div className="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-3 mb-5">
              {CATEGORIES.map((category) => (
                <div key={category} className="col">
                  <Link href={`/services?category=${encodeURIComponent(category)}`} className="category-tile">
                    <i className={`fa-solid ${getIcon(category)}`}></i>
                    <span>{category}</span>
                  </Link>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-between align-items-center">
              <h2 className="section-title mb-0">Popular Services</h2>
              <Link href="/services" className="btn btn-outline-dark btn-sm">
                View all
              </Link>
            </div>

            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1 mb-5">
              {services.slice(0, 6).map((service) => (
                <div key={service.id} className="col">
                  <ServiceCard service={service} />
                </div>
              ))}
            </div>

            <h2 className="section-title">How It Works</h2>
            <div className="row g-4 text-center mb-5">
              <div className="col-md-4">
                <div className="step-box">
                  <span className="step-number">1</span>
                  <h5>Choose a service</h5>
                  <p>Pick the repair you need from our list of services.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="step-box">
                  <span className="step-number">2</span>
                  <h5>Book a time slot</h5>
                  <p>Select a date and a time that suits you, at home or in the shop.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="step-box">
                  <span className="step-number">3</span>
                  <h5>Get it fixed</h5>
                  <p>Track the status of your booking until the repair is completed.</p>
                </div>
              </div>
            </div>

            <div className="cta-banner text-center">
              <h3 className="fw-bold">Ready to get it fixed?</h3>
              <p className="mb-3">Booking takes less than two minutes.</p>
              <Link href="/book" className="btn btn-warning btn-lg fw-semibold">
                Book a Repair Now
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Home;