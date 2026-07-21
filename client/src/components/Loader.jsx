import "./Loader.css";

/**
 * Simple spinner shown while data is being fetched from the API.
 */
const Loader = ({ label = "Loading..." }) => {
  return (
    <div className="loader-wrap">
      <span className="loader-spinner" />
      <p>{label}</p>
    </div>
  );
};

export default Loader;
