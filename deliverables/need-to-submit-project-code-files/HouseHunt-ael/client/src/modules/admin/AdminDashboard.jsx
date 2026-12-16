
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarDays,
  LogOut,
  Menu,
  X,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Home,
  MapPin,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  UserCheck,
  BarChart3,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const money = (value) =>
  "$" + Number(value || 0).toLocaleString("en-US");

const statusStyle = (status) => {
  const value = String(status || "").toLowerCase();

  if (
    ["approved", "granted", "confirmed", "paid", "available", "verified", "active"].includes(value)
  ) {
    return "bg-emerald-100 text-emerald-700";
  }

  if (
    ["pending", "ungranted", "pending_verification", "unpaid"].includes(value)
  ) {
    return "bg-amber-100 text-amber-700";
  }

  if (
    ["rejected", "cancelled", "canceled", "unavailable", "suspended", "refunded"].includes(value)
  ) {
    return "bg-red-100 text-red-700";
  }

  return "bg-slate-100 text-slate-600";
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");

  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mobileMenu, setMobileMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [chartMode, setChartMode] = useState("users");

  // =========================
  // LOAD DASHBOARD DATA
  // =========================

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        api.get("/admin/users"),
        api.get("/registrations/pending"),
        api.get("/admin/properties"),
        api.get("/admin/bookings"),
      ]);

      setUsers(results[0].data.users || []);
      setPending(results[1].data.users || []);
      setProperties(results[2].data.properties || []);
      setBookings(results[3].data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Yakin ingin logout dari akun Admin?"
    );

    if (!confirmed) return;

    logout();
    navigate("/login", { replace: true });
  };

  // =========================
  // STATISTICS
  // =========================

  const stats = useMemo(
    () => ({
      users: users.length,
      owners: users.filter((u) => u.type === "owner").length,
      renters: users.filter((u) => u.type === "renter").length,
      properties: properties.length,
      bookings: bookings.length,
    }),
    [users, properties, bookings]
  );

  const bookingStats = useMemo(() => {
    const result = {
      confirmed: 0,
      pending: 0,
      rejected: 0,
      other: 0,
    };

    bookings.forEach((booking) => {
      const status = String(
        booking.bookingStatus || ""
      ).toLowerCase();

      if (["confirmed", "approved"].includes(status)) {
        result.confirmed++;
      } else if (status === "pending") {
        result.pending++;
      } else if (
        ["rejected", "cancelled", "canceled"].includes(status)
      ) {
        result.rejected++;
      } else {
        result.other++;
      }
    });

    return result;
  }, [bookings]);

  const totalBookings = bookings.length || 1;

  const confirmedPercent =
    (bookingStats.confirmed / totalBookings) * 100;

  const pendingPercent =
    (bookingStats.pending / totalBookings) * 100;

  const rejectedPercent =
    (bookingStats.rejected / totalBookings) * 100;

  const confirmedEnd = confirmedPercent;
  const pendingEnd = confirmedEnd + pendingPercent;
  const rejectedEnd = pendingEnd + rejectedPercent;

  const donutBackground = `conic-gradient(
    #059669 0% ${confirmedEnd}%,
    #f59e0b ${confirmedEnd}% ${pendingEnd}%,
    #ef4444 ${pendingEnd}% ${rejectedEnd}%,
    #cbd5e1 ${rejectedEnd}% 100%
  )`;

  // =========================
  // REGISTRATION APPROVAL
  // =========================

  const review = async (id, approvalStatus) => {
    const action =
      approvalStatus === "approved"
        ? "menyetujui"
        : "menolak";

    if (
      !window.confirm(
        `Yakin ingin ${action} pendaftaran ini?`
      )
    ) {
      return;
    }

    try {
      await api.put(
        `/registrations/${id}/approval`,
        { approvalStatus }
      );

      await loadData();
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Failed to update approval."
      );
    }
  };

  // =========================
  // PROPERTY APPROVAL
  // =========================

  const reviewProperty = async (id, approvalStatus) => {
    const action =
      approvalStatus === "approved"
        ? "menyetujui"
        : "menolak";

    let rejectionReason = "";

    if (approvalStatus === "rejected") {
      rejectionReason = window.prompt(
        "Enter the reason for rejecting this property:"
      );

      if (rejectionReason === null) return;

      if (!rejectionReason.trim()) {
        window.alert("A rejection reason is required.");
        return;
      }
    }

    if (
      !window.confirm(
        `Are you sure you want to ${action} this property?`
      )
    ) {
      return;
    }

    try {
      await api.put(
        `/admin/properties/${id}/approval`,
        {
          approvalStatus,
          rejectionReason,
        }
      );

      window.alert(
        approvalStatus === "approved"
          ? "Property approved successfully."
          : "Property rejected successfully."
      );

      await loadData();
    } catch (err) {
      console.error("Property Approval Error:", err);

      window.alert(
        err.response?.data?.message ||
          "Failed to update property status."
      );
    }
  };

  // =========================
  // OWNER ACCESS APPROVAL
  // =========================

  const updateOwnerApproval = async (user, granted) => {
    if (user.approvalStatus !== "approved") {
      window.alert("Approve the owner account registration first.");
      return;
    }
    const action = granted === "granted" ? "memberikan" : "mencabut";
    if (!window.confirm(`Yakin ingin ${action} akses Owner untuk ${user.name}?`)) return;
    try {
      await api.put(`/admin/owners/${user._id}/approval`, { granted });
      await loadData();
    } catch (err) {
      window.alert(err.response?.data?.message || "Failed to update owner access.");
    }
  };

  // =========================
  // USER ACCESS CONTROL
  // =========================

  const updateUserAccess = async (user, accessStatus) => {
    if (user.type === "admin") {
      window.alert("Akses akun Admin tidak dapat diubah dari dashboard ini.");
      return;
    }

    const action = accessStatus === "suspended" ? "mencabut" : "memberikan kembali";
    let accessReason = "";

    if (accessStatus === "suspended") {
      accessReason = window.prompt("Enter the reason for revoking access:");
      if (accessReason === null) return;
      if (!accessReason.trim()) {
        window.alert("An access revocation reason is required.");
        return;
      }
    }

    if (!window.confirm(`Yakin ingin ${action} akses ${user.name}?`)) return;

    try {
      await api.put(`/admin/users/${user._id}/access`, {
        accessStatus,
        accessReason,
      });
      window.alert(accessStatus === "suspended" ? "User access revoked successfully." : "User access restored successfully.");
      await loadData();
    } catch (err) {
      window.alert(err.response?.data?.message || "Failed to update user access.");
    }
  };

  // =========================
  // BOOKING APPROVAL
  // =========================

  const reviewBooking = async (booking, bookingStatus) => {
    const action = bookingStatus === "confirmed" ? "menyetujui" : "menolak";
    let rejectionReason = "";

    if (bookingStatus === "rejected") {
      rejectionReason = window.prompt("Enter the reason for rejecting the booking:");
      if (rejectionReason === null) return;
      if (!rejectionReason.trim()) {
        window.alert("A rejection reason is required.");
        return;
      }
    }

    if (!window.confirm(`Yakin ingin ${action} booking ini?`)) return;

    try {
      await api.put(`/admin/bookings/${booking._id}/status`, {
        bookingStatus,
        rejectionReason,
      });
      window.alert(bookingStatus === "confirmed" ? "Booking approved successfully." : "Booking rejected successfully.");
      await loadData();
    } catch (err) {
      window.alert(err.response?.data?.message || "Failed to update booking status.");
    }
  };

  // =========================
  // PAYMENT VERIFICATION
  // =========================

  const viewPaymentProof = async (bookingId) => {
    const opened = window.open("about:blank", "_blank");
    if (!opened) {
      window.alert("Your browser blocked the new tab. Allow pop-ups to view the payment receipt.");
      return;
    }
    opened.document.title = "Loading payment receipt...";
    try {
      const response = await api.get(`/admin/bookings/${bookingId}/payment-proof`, { responseType: "blob" });
      const fileUrl = URL.createObjectURL(response.data);
      opened.location.href = fileUrl;
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch (err) {
      opened.close();
      window.alert(err.response?.data?.message || "Failed to open payment receipt.");
    }
  };

  const reviewPayment = async (booking, paymentStatus) => {
    if (paymentStatus === "paid" && !booking.paymentProofPath) {
      window.alert("Payment receipt is not available. The payment cannot be verified.");
      return;
    }

    let paymentRejectionReason = "";
    if (paymentStatus === "rejected") {
      paymentRejectionReason = window.prompt("Enter the reason for rejecting the payment:");
      if (paymentRejectionReason === null) return;
      if (!paymentRejectionReason.trim()) {
        window.alert("A payment rejection reason is required.");
        return;
      }
    }

    const action = paymentStatus === "paid" ? "memverifikasi" : "menolak";
    if (!window.confirm(`Yakin ingin ${action} pembayaran ini?`)) return;

    try {
      await api.put(`/admin/bookings/${booking._id}/payment`, {
        paymentStatus,
        paymentRejectionReason,
      });
      window.alert(paymentStatus === "paid" ? "Payment verified successfully." : "Payment rejected successfully.");
      await loadData();
    } catch (err) {
      window.alert(err.response?.data?.message || "Failed to update payment status.");
    }
  };

  // =========================
  // NAVIGATION
  // =========================

  const navigation = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "users",
      label: "Users",
      icon: Users,
    },
    {
      id: "properties",
      label: "Properties",
      icon: Building2,
    },
    {
      id: "bookings",
      label: "Bookings",
      icon: CalendarDays,
    },
  ];

  const changeTab = (tab) => {
    setActiveTab(tab);
    setMobileMenu(false);
  };

  const statCards = [
    {
      label: "Total Users",
      value: stats.users,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      tab: "users",
    },
    {
      label: "Property Owners",
      value: stats.owners,
      icon: Home,
      color: "bg-emerald-50 text-emerald-600",
      tab: "users",
    },
    {
      label: "Renters",
      value: stats.renters,
      icon: UserCheck,
      color: "bg-violet-50 text-violet-600",
      tab: "users",
    },
    {
      label: "Properties",
      value: stats.properties,
      icon: Building2,
      color: "bg-amber-50 text-amber-600",
      tab: "properties",
    },
    {
      label: "Bookings",
      value: stats.bookings,
      icon: CalendarDays,
      color: "bg-rose-50 text-rose-600",
      tab: "bookings",
    },
  ];

  // =========================
  // SIDEBAR
  // =========================

  const SidebarContent = ({ isMobile = false }) => {
    const isCollapsed = collapsed && !isMobile;

    return (
      <>
        <div
          className={`flex items-center border-b border-slate-800 ${
            isCollapsed
              ? "justify-center px-3 py-7"
              : "justify-between px-6 py-7"
          }`}
        >
          <Link
            to="/"
            className="text-2xl font-extrabold text-white"
          >
            {isCollapsed ? (
              <span className="text-emerald-400">H.</span>
            ) : (
              <>
                HouseHunt
                <span className="text-emerald-400">.</span>
              </>
            )}
          </Link>

          {isMobile && (
            <button
              onClick={() => setMobileMenu(false)}
              className="text-slate-400 hover:text-white"
              aria-label="Close menu"
            >
              <X size={21} />
            </button>
          )}
        </div>

        {!isCollapsed && (
          <div className="px-6 pt-4">
            <p className="text-xs text-slate-400">
              Administration Panel
            </p>
          </div>
        )}

        <div className="px-3 py-7">
          {!isCollapsed && (
            <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">
              Main Menu
            </p>
          )}

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => changeTab(item.id)}
                  title={isCollapsed ? item.label : ""}
                  className={`flex w-full items-center rounded-xl py-3 text-left text-sm font-semibold transition ${
                    isCollapsed
                      ? "justify-center px-2"
                      : "gap-3 px-4"
                  } ${
                    activeTab === item.id
                      ? "bg-emerald-700 text-white shadow-lg shadow-emerald-950/20"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {!isCollapsed && item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-3">
          <button
            onClick={handleLogout}
            title={isCollapsed ? "Logout" : ""}
            className={`flex w-full items-center rounded-xl py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 hover:text-red-300 ${
              isCollapsed
                ? "justify-center px-2"
                : "gap-3 px-4"
            }`}
          >
            <LogOut size={19} />
            {!isCollapsed && "Logout"}
          </button>
        </div>
      </>
    );
  };

  // =========================
  // SMALL COMPONENTS
  // =========================

  const Empty = ({ children }) => (
    <div className="py-12 text-center text-sm text-slate-400">
      {children}
    </div>
  );

  const StatCard = ({ item }) => {
    const Icon = item.icon;

    return (
      <button
        onClick={() => changeTab(item.tab)}
        className="group rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">
              {item.label}
            </p>

            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {item.value}
            </p>
          </div>

          <div
            className={`rounded-xl p-3 ${item.color}`}
          >
            <Icon size={23} />
          </div>
        </div>

        <p className="mt-4 text-xs font-semibold text-emerald-700 opacity-0 transition group-hover:opacity-100">
          View details →
        </p>
      </button>
    );
  };

  // =========================
  // MAIN VIEW
  // =========================

  return (
    <div className="min-h-screen bg-[#f7f9f7] md:flex">

      {/* DESKTOP SIDEBAR */}

      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-slate-950 transition-all duration-300 md:flex ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <SidebarContent />

        <div className="border-t border-slate-800 p-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex w-full items-center justify-center rounded-xl py-3 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={20} />
            ) : (
              <div className="flex items-center gap-3">
                <ChevronLeft size={20} />
                <span className="text-xs font-semibold">
                  Collapse Sidebar
                </span>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* MOBILE SIDEBAR */}

      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <aside className="flex h-full w-72 flex-col bg-slate-950 shadow-2xl">
            <SidebarContent isMobile />
          </aside>

          <button
            onClick={() => setMobileMenu(false)}
            className="flex-1 bg-black/50"
            aria-label="Close sidebar"
          />
        </div>
      )}

      {/* MAIN CONTENT */}

      <div className="min-w-0 flex-1">

        {/* HEADER */}

        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="text-slate-600 md:hidden"
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                {navigation.find(
                  (item) => item.id === activeTab
                )?.label}
              </h1>

              <p className="text-xs text-slate-500">
                HouseHunt Admin Panel
              </p>
            </div>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">
              Refresh Data
            </span>
          </button>
        </header>

        {/* PAGE CONTENT */}

        <main className="mx-auto max-w-7xl space-y-8 p-5 md:p-9">

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center text-slate-500 shadow-sm">
              <RefreshCw
                size={25}
                className="mx-auto mb-3 animate-spin text-emerald-700"
              />
              Loading dashboard data...
            </div>
          ) : (
            <>

              {/* ================= OVERVIEW ================= */}

              {activeTab === "overview" && (
                <>
                  <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-700 p-7 text-white shadow-lg md:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-6">
                      <div>
                        <p className="text-sm font-semibold tracking-widest text-emerald-200">
                          WELCOME BACK
                        </p>

                        <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                          Dashboard Overview
                        </h2>

                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-100">
                          Monitor HouseHunt activity, users, properties,
                          and HouseHunt rental transactions
                          melalui satu dashboard.
                        </p>
                      </div>

                      <div className="hidden rounded-2xl border border-white/20 bg-white/10 p-5 md:block">
                        <BarChart3 size={48} />
                      </div>
                    </div>
                  </section>

                  {/* STATISTICS */}

                  <section>
                    <div className="mb-5">
                      <h3 className="text-lg font-bold text-slate-900">
                        Platform Statistics
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Ringkasan data platform HouseHunt.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                      {statCards.map((item) => (
                        <StatCard
                          key={item.label}
                          item={item}
                        />
                      ))}
                    </div>
                  </section>

                  {/* ANALYTICS */}

                  <section className="grid gap-6 xl:grid-cols-5">

                    {/* BAR CHART */}

                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-3">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            Platform Analytics
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            Perbandingan data platform.
                          </p>
                        </div>

                        <div className="flex rounded-xl bg-slate-100 p-1">
                          <button
                            onClick={() => setChartMode("users")}
                            className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                              chartMode === "users"
                                ? "bg-white text-emerald-700 shadow-sm"
                                : "text-slate-500"
                            }`}
                          >
                            Users
                          </button>

                          <button
                            onClick={() => setChartMode("activity")}
                            className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                              chartMode === "activity"
                                ? "bg-white text-emerald-700 shadow-sm"
                                : "text-slate-500"
                            }`}
                          >
                            Activity
                          </button>
                        </div>
                      </div>

                      {(() => {
                        const chartData =
                          chartMode === "users"
                            ? [
                                {
                                  label: "All Users",
                                  value: stats.users,
                                },
                                {
                                  label: "Owners",
                                  value: stats.owners,
                                },
                                {
                                  label: "Renters",
                                  value: stats.renters,
                                },
                              ]
                            : [
                                {
                                  label: "Properties",
                                  value: stats.properties,
                                },
                                {
                                  label: "Bookings",
                                  value: stats.bookings,
                                },
                                {
                                  label: "Pending",
                                  value: pending.length,
                                },
                              ];

                        const maxValue = Math.max(
                          ...chartData.map((item) => item.value),
                          1
                        );

                        return (
                          <div className="mt-8 space-y-6">
                            {chartData.map((item) => (
                              <div key={item.label}>
                                <div className="mb-2 flex items-center justify-between">
                                  <span className="text-sm font-semibold text-slate-600">
                                    {item.label}
                                  </span>

                                  <span className="text-sm font-bold text-slate-900">
                                    {item.value}
                                  </span>
                                </div>

                                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700"
                                    style={{
                                      width: `${
                                        (item.value / maxValue) * 100
                                      }%`,
                                    }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}

                      <div className="mt-8 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400">
                        <TrendingUp
                          size={15}
                          className="text-emerald-600"
                        />
                        Data diperbarui berdasarkan database saat ini.
                      </div>
                    </div>

                    {/* BOOKING DONUT */}

                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                      <h3 className="text-lg font-bold text-slate-900">
                        Booking Status
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Distribusi status booking.
                      </p>

                      <div className="flex flex-col items-center py-7">
                        <div
                          className="relative flex h-48 w-48 items-center justify-center rounded-full"
                          style={{
                            background: donutBackground,
                          }}
                        >
                          <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                            <span className="text-3xl font-extrabold text-slate-900">
                              {bookings.length}
                            </span>

                            <span className="text-xs text-slate-500">
                              Total Bookings
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {[
                          {
                            label: "Confirmed",
                            value: bookingStats.confirmed,
                            color: "bg-emerald-500",
                          },
                          {
                            label: "Pending",
                            value: bookingStats.pending,
                            color: "bg-amber-500",
                          },
                          {
                            label: "Rejected / Cancelled",
                            value: bookingStats.rejected,
                            color: "bg-red-500",
                          },
                          {
                            label: "Other",
                            value: bookingStats.other,
                            color: "bg-slate-400",
                          },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                              />
                              <span className="text-slate-600">
                                {item.label}
                              </span>
                            </div>

                            <span className="font-bold text-slate-900">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* PENDING REGISTRATIONS */}

                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Pending Registrations
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Pendaftaran yang membutuhkan persetujuan Admin.
                        </p>
                      </div>

                      <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
                        {pending.length} Pending
                      </span>
                    </div>

                    {pending.length === 0 ? (
                      <Empty>
                        No registrations are waiting for approval.
                      </Empty>
                    ) : (
                      <div className="mt-5 divide-y divide-slate-100">
                        {pending.slice(0, 5).map((user) => (
                          <div
                            key={user._id}
                            className="flex flex-wrap items-center justify-between gap-4 py-4"
                          >
                            <div>
                              <p className="font-bold text-slate-800">
                                {user.name}
                              </p>

                              <p className="mt-1 text-sm text-slate-500">
                                {user.email} · {user.type}
                              </p>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  review(user._id, "approved")
                                }
                                className="flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
                              >
                                <CheckCircle2 size={14} />
                                Approve
                              </button>

                              <button
                                onClick={() =>
                                  review(user._id, "rejected")
                                }
                                className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700"
                              >
                                <XCircle size={14} />
                                Reject
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* ================= USERS ================= */}

              {activeTab === "users" && (
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        User Management
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        HouseHunt user accounts.
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">
                      {users.length} Users
                    </span>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="p-4">User</th>
                          <th className="p-4">Phone</th>
                          <th className="p-4">Role</th>
                          <th className="p-4">Approval</th>
                          <th className="p-4">Owner Access</th>
                          <th className="p-4">Account Access</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {users.map((user) => (
                          <tr
                            key={user._id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="p-4">
                              <p className="font-bold text-slate-800">
                                {user.name}
                              </p>

                              <p className="text-xs text-slate-500">
                                {user.email}
                              </p>
                            </td>

                            <td className="p-4">
                              {user.phone || "-"}
                            </td>

                            <td className="p-4 capitalize">
                              {user.type}
                            </td>

                            <td className="p-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                  user.approvalStatus
                                )}`}
                              >
                                {user.approvalStatus || "-"}
                              </span>
                            </td>

                            <td className="p-4">
                              {user.type === "owner" ? (
                                <>
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(user.granted)}`}
                                >
                                  {String(user.granted ?? "ungranted")}
                                </span>
                                {user.approvalStatus === "approved" && (
                                  <button
                                    onClick={() => updateOwnerApproval(user, user.granted === "granted" ? "ungranted" : "granted")}
                                    className={`mt-2 block whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold text-white ${user.granted === "granted" ? "bg-red-600 hover:bg-red-700" : "bg-emerald-700 hover:bg-emerald-800"}`}
                                  >
                                    {user.granted === "granted" ? "Cabut Owner" : "Berikan Akses Owner"}
                                  </button>
                                )}
                                </>
                              ) : "-"}
                            </td>

                            <td className="p-4">
                              <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(user.accessStatus || "active")}`}>
                                {user.accessStatus || "active"}
                              </span>
                              {user.accessReason && user.accessStatus === "suspended" && (
                                <p className="mt-1 max-w-[180px] text-xs text-red-600">Reason: {user.accessReason}</p>
                              )}
                            </td>

                            <td className="p-4">
                              {user.type !== "admin" && (
                                <button
                                  onClick={() => updateUserAccess(user, (user.accessStatus || "active") === "active" ? "suspended" : "active")}
                                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold text-white transition ${(user.accessStatus || "active") === "active" ? "bg-red-600 hover:bg-red-700" : "bg-emerald-700 hover:bg-emerald-800"}`}
                                >
                                  {(user.accessStatus || "active") === "active" ? "Cabut Akses" : "Beri Akses"}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {users.length === 0 && (
                      <Empty>No users yet.</Empty>
                    )}
                  </div>
                </section>
              )}

              {/* ================= PROPERTIES ================= */}

              {activeTab === "properties" && (
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Property Management
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Review and manage property approvals from owners.
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">
                      {properties.length} Properties
                    </span>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[1000px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="p-4">Property</th>
                          <th className="p-4">Owner</th>
                          <th className="p-4">Price</th>
                          <th className="p-4">Approval</th>
                          <th className="p-4">Availability</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {properties.map((property) => {
                          const approval = String(
                            property.approvalStatus || "pending"
                          ).toLowerCase();

                          return (
                            <tr
                              key={property._id}
                              className="transition hover:bg-slate-50"
                            >
                              <td className="p-4">
                                <p className="font-bold text-slate-800">
                                  {property.propertyTitle ||
                                    "Untitled Property"}
                                </p>

                                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                  <MapPin size={13} />
                                  {property.propertyAddress || "-"}
                                </p>
                              </td>

                              <td className="p-4">
                                {property.ownerId?.name ||
                                  property.ownerName ||
                                  "-"}
                              </td>

                              <td className="p-4 font-semibold">
                                {money(property.propertyAmt)}
                                {" / "}
                                {property.pricePeriod || "monthly"}
                              </td>

                              <td className="p-4">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                    approval
                                  )}`}
                                >
                                  {approval}
                                </span>

                                {property.rejectionReason && (
                                  <p className="mt-2 max-w-[180px] text-xs text-red-600">
                                    Reason: {property.rejectionReason}
                                  </p>
                                )}
                              </td>

                              <td className="p-4">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                    property.isAvailable
                                  )}`}
                                >
                                  {property.isAvailable || "-"}
                                </span>
                              </td>

                              <td className="p-4">
                                {approval === "pending" ? (
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      onClick={() => reviewProperty(property._id, "approved")}
                                      className="flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
                                    >
                                      <CheckCircle2 size={14} /> Approve
                                    </button>
                                    <button
                                      onClick={() => reviewProperty(property._id, "rejected")}
                                      className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700"
                                    >
                                      <XCircle size={14} /> Reject
                                    </button>
                                  </div>
                                ) : approval === "approved" ? (
                                  <span className="whitespace-nowrap font-semibold text-emerald-700">
                                    <CheckCircle2 size={16} className="mr-1 inline" />
                                    Sudah Disetujui
                                  </span>
                                ) : approval === "rejected" ? (
                                  <span className="whitespace-nowrap font-semibold text-red-600">
                                    <XCircle size={16} className="mr-1 inline" />
                                    Ditolak
                                  </span>
                                ) : (
                                  <span className="text-slate-500">-</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {properties.length === 0 && (
                      <Empty>No properties yet.</Empty>
                    )}
                  </div>
                </section>
              )}

              {/* ================= BOOKINGS ================= */}

              {activeTab === "bookings" && (
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Booking Management
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Monitor property rental requests.
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">
                      {bookings.length} Bookings
                    </span>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[1250px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="p-4">Renter</th>
                          <th className="p-4">Property</th>
                          <th className="p-4">Rental Period</th>
                          <th className="p-4">Amount</th>
                          <th className="p-4">Booking Status</th>
                          <th className="p-4">Payment</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {bookings.map((booking) => (
                          <tr
                            key={booking._id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="p-4 font-medium text-slate-800">
                              {booking.userId?.name ||
                                booking.userName ||
                                "-"}
                            </td>

                            <td className="p-4">
                              {booking.propertyId?.propertyTitle || "-"}
                            </td>

                            <td className="p-4 text-xs">
                              {formatDate(booking.startDate)}
                              {" - "}
                              {formatDate(booking.endDate)}
                            </td>

                            <td className="p-4 font-semibold">
                              {money(booking.paymentAmount)}
                            </td>

                            <td className="p-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                  booking.bookingStatus
                                )}`}
                              >
                                {booking.bookingStatus || "-"}
                              </span>
                            </td>

                            <td className="p-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(booking.paymentStatus)}`}
                              >
                                {booking.paymentStatus || "unpaid"}
                              </span>
                              {booking.paymentRejectionReason && (
                                <p className="mt-2 max-w-[180px] text-xs text-red-600">Reason: {booking.paymentRejectionReason}</p>
                              )}
                            </td>

                            <td className="p-4">
                              <div className="flex min-w-[190px] flex-col gap-2">
                                {booking.bookingStatus === "pending" && (
                                  <>
                                    <button
                                      onClick={() => reviewBooking(booking, "confirmed")}
                                      className="flex items-center justify-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                                    >
                                      <CheckCircle2 size={14} /> Approve Booking
                                    </button>
                                    <button
                                      onClick={() => reviewBooking(booking, "rejected")}
                                      className="flex items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                                    >
                                      <XCircle size={14} /> Reject Booking
                                    </button>
                                  </>
                                )}

                                {booking.bookingStatus === "confirmed" && booking.paymentStatus === "pending_verification" && (
                                  <>
                                    {booking.paymentProofPath ? (
                                      <button
                                        onClick={() => viewPaymentProof(booking._id)}
                                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                                      >
                                        View Payment Receipt
                                      </button>
                                    ) : (
                                      <span className="text-xs text-amber-700">Receipt unavailable</span>
                                    )}
                                    <button
                                      onClick={() => reviewPayment(booking, "paid")}
                                      disabled={!booking.paymentProofPath}
                                      className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                      Verify Payment
                                    </button>
                                    <button
                                      onClick={() => reviewPayment(booking, "rejected")}
                                      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                                    >
                                      Reject Payment
                                    </button>
                                  </>
                                )}
                                {booking.bookingStatus !== "pending" && !(booking.bookingStatus === "confirmed" && booking.paymentStatus === "pending_verification") && (
                                  <span className="text-xs text-slate-400">No actions available</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {bookings.length === 0 && (
                      <Empty>No bookings yet.</Empty>
                    )}
                  </div>
                </section>
              )}
            </>
          )}
        </main>

        {/* FOOTER */}

        <footer className="border-t border-slate-200 bg-white px-5 py-5 text-center text-xs text-slate-400 md:px-9">
          © {new Date().getFullYear()} HouseHunt. Admin Dashboard.
        </footer>
      </div>
    </div>
  );
}
