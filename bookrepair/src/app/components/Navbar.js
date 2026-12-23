"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  function linkClass(isActive) {
    return isActive ? "nav-link active fw-semibold" : "nav-link";
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark app-navbar px-4">
      <Link className="navbar-brand fw-bold" href="/" onClick={closeMenu}>
        <i className="fa-solid fa-screwdriver-wrench me-2 brand-icon"></i>
        QuickFix
      </Link>

      <button
        className="navbar-toggler"
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className={menuOpen ? "collapse navbar-collapse show" : "collapse navbar-collapse"}>
        <ul className="navbar-nav ms-auto align-items-lg-center">
          <li className="nav-item">
            <Link href="/" className={linkClass(pathname === "/")} onClick={closeMenu}>
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/services" className={linkClass(pathname.startsWith("/services"))} onClick={closeMenu}>
              Services
            </Link>
          </li>
          <li className="nav-item">
            <Link
              href="/track"
              className={linkClass(pathname.startsWith("/track") || pathname.startsWith("/bookings") || pathname.startsWith("/edit-booking"))}
              onClick={closeMenu}
            >
              Track Booking
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/admin" className={linkClass(pathname.startsWith("/admin"))} onClick={closeMenu}>
              Admin
            </Link>
          </li>
          <li className="nav-item ms-lg-3 mt-2 mt-lg-0">
            <Link href="/book" className="btn btn-warning fw-semibold" onClick={closeMenu}>
              <i className="fa-regular fa-calendar-check me-2"></i>
              Book a Repair
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
