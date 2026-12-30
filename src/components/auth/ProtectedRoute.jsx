import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { getAccessToken } from "../../apis/apiClient";

/**
 * Blocks access to authenticated app routes when no valid JWT session exists.
 * Redirects unauthenticated visitors cleanly to /login.
 */
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const isAuthenticated = useSelector((state) => state.auth?.isAuthenticated);
  const hasToken = Boolean(getAccessToken());

  if (!isAuthenticated || !hasToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
