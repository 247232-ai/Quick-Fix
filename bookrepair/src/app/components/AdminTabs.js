"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function AdminTabs() {
  const pathname = usePathname();

  function tabClass(isActive) {
    return isActive ? "nav-link active" : "nav-link";
  }

  return (
    <ul className="nav nav-pills admin-tabs mb-4">
      <li className="nav-item">
        <Link href="/admin" className={tabClass(pathname === "/admin")}>
          <i className="fa-solid fa-chart-pie me-2"></i>
          Dashboard
        </Link>
      </li>
      <li className="nav-item">
        <Link href="/admin/bookings" className={tabClass(pathname.startsWith("/admin/bookings"))}>
          <i className="fa-solid fa-calendar-days me-2"></i>
          Bookings
        </Link>
      </li>
      <li className="nav-item">
        <Link href="/admin/services" className={tabClass(pathname.startsWith("/admin/services"))}>
          <i className="fa-solid fa-screwdriver-wrench me-2"></i>
          Services
        </Link>
      </li>
    </ul>
  );
}

export default AdminTabs;
