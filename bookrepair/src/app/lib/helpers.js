export const CATEGORIES = ["Mobile", "Laptop", "AC & Cooling", "Plumbing", "Electrical", "TV & Appliances"];

export const STATUSES = ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled"];

export const TIME_SLOTS = [
  "09:00 AM - 11:00 AM",
  "11:00 AM - 01:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
];

const icons = {
  Mobile: "fa-mobile-screen",
  Laptop: "fa-laptop",
  "AC & Cooling": "fa-snowflake",
  Plumbing: "fa-faucet-drip",
  Electrical: "fa-bolt",
  "TV & Appliances": "fa-tv",
};

export function getIcon(category) {
  return icons[category] || "fa-screwdriver-wrench";
}

export function formatPrice(value) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return "Not set";
  }
  return "Rs " + Number(value).toLocaleString("en-US");
}

export function formatDate(dateString) {
  if (!dateString) {
    return "";
  }
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// today as YYYY-MM-DD, used as the minimum date in the booking form
export function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function bookingRef(id) {
  return "QF-" + String(id).padStart(4, "0");
}

// a booking can only be edited or cancelled before the work starts
export function canChange(booking) {
  return booking.status === "Pending" || booking.status === "Confirmed";
}

export function getErrorMessage(error, fallback) {
  if (error.code === "ERR_NETWORK") {
    return "Cannot connect to the server. Please make sure the API is running.";
  }
  // the API explains the reason, e.g. "You have already booked this service..."
  return error.response?.data?.message || fallback;
}
