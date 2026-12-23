function Pagination({ page, totalPages, onChange }) {
  return (
    <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
      <button
        className="btn btn-outline-dark"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <i className="fa-solid fa-chevron-left me-2"></i>
        Previous
      </button>

      <span className="fw-semibold">
        Page {page} of {totalPages}
      </span>

      <button
        className="btn btn-outline-dark"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
        <i className="fa-solid fa-chevron-right ms-2"></i>
      </button>
    </div>
  );
}

export default Pagination;
