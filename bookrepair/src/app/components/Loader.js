function Loader({ text }) {
  return (
    <div className="text-center my-5">
      <div className="spinner-border text-primary"></div>
      <p className="mt-2 text-muted">{text || "Loading..."}</p>
    </div>
  );
}

export default Loader;
