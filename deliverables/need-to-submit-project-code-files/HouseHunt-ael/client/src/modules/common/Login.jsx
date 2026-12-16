
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;
      login(user, token);

      const requestedPath = location.state?.from;
      if (requestedPath && user.type === "renter") {
        navigate(requestedPath, { replace: true });
      } else if (user.type === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (user.type === "owner") {
        navigate("/owner/dashboard", { replace: true });
      } else {
        navigate("/renter/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 text-2xl font-bold text-emerald-700"
        >
          <Home />
          HouseHunt
        </Link>

        <h1 className="mt-8 text-center text-3xl font-bold">
          Welcome Back
        </h1>

        <p className="mt-2 text-center text-sm text-slate-500">
          Sign in to continue to your account
        </p>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-600"
            />
          </div>

          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-emerald-700"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Do not have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-emerald-700"
          >
            Create Account
          </Link>
        </p>

        <Link
          to="/"
          className="mt-6 block text-center text-sm text-slate-400"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
