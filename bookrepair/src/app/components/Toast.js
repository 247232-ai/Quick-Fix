"use client";

import { useEffect } from "react";

function Toast({ message, type, onClose }) {
  // hide the notification by itself after 3 seconds
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div className={`app-toast app-toast-${type}`}>
      <i className={type === "success" ? "fa-solid fa-circle-check me-2" : "fa-solid fa-circle-exclamation me-2"}></i>
      {message}
    </div>
  );
}

export default Toast;
