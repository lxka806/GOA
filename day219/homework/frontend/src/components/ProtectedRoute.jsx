
import { Navigate } from "react-router-dom";

function ProtectedRoute({ user, isLoading, children }) {
    if (isLoading) {
        return <p>Checking your account...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
