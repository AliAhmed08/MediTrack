import { Link } from "react-router-dom";
import { CircleAlert } from "lucide-react";
import "./NotFound.css";

const NotFound = () => {
  return (
    <div className="page not-found">
      <div className="not-found-icon">
        <CircleAlert size={34} strokeWidth={2} />
      </div>
      <h1>404</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
