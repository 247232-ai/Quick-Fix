function StatusBadge({ status }) {
  const classes = {
    Pending: "bg-warning text-dark",
    Confirmed: "bg-info text-dark",
    "In Progress": "bg-primary",
    Completed: "bg-success",
    Cancelled: "bg-danger",
  };

  return <span className={`badge ${classes[status] || "bg-secondary"}`}>{status}</span>;
}

export default StatusBadge;
