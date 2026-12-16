
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";

export default function BookingForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    startDate: "",
    endDate: "",
    message: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [property, setProperty] = useState(null);
  const [propertyLoading, setPropertyLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get(`/user/properties/${id}`)
      .then(({ data }) => { if (active) setProperty(data.property); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Property could not be found or is unavailable."); })
      .finally(() => { if (active) setPropertyLoading(false); });
    return () => { active = false; };
  }, [id]);

  const addCalendarPeriod = (dateString, count, period) => {
    const [year, month, day] = dateString.split("-").map(Number);
    let targetYear = year;
    let targetMonth = month - 1;
    if (period === "monthly") {
      const total = targetMonth + count;
      targetYear += Math.floor(total / 12);
      targetMonth = total % 12;
    } else {
      targetYear += count;
    }
    const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
    const result = new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay)));
    return result.toISOString().slice(0, 10);
  };

  const validateRentalDates = () => {
    if (!form.startDate || !form.endDate || !property) return "Please select the start and end dates first.";
    if (form.endDate <= form.startDate) return "The end date must be after the start date.";
    if (property.pricePeriod === "daily") return "";
    for (let unit = 1; unit <= 600; unit += 1) {
      const expected = addCalendarPeriod(form.startDate, unit, property.pricePeriod);
      if (expected === form.endDate) return "";
      if (expected > form.endDate) break;
    }
    return property.pricePeriod === "monthly"
      ? "For monthly rentals, the end date must fall on the same day in the following month (or a multiple of months)."
      : "For yearly rentals, the end date must fall on the same day and month in the following year (or a multiple of years).";
  };

  const rentalUnits = (() => {
    if (!form.startDate || !form.endDate || !property) return 0;
    if (property.pricePeriod === "daily") return Math.round((new Date(`${form.endDate}T00:00:00Z`) - new Date(`${form.startDate}T00:00:00Z`)) / 86400000);
    for (let unit = 1; unit <= 600; unit += 1) {
      const expected = addCalendarPeriod(form.startDate, unit, property.pricePeriod);
      if (expected === form.endDate) return unit;
      if (expected > form.endDate) break;
    }
    return 0;
  })();

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Please log in before making a booking.");
      return;
    }

    if (form.startDate < minDate) {
      setError("Start date cannot be earlier than today.");
      return;
    }

    const dateError = validateRentalDates();
    if (dateError) {
      setError(dateError);
      return;
    }
    if (property?.isAvailable !== "Available") {
      setError("This property is no longer available for booking.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/user/bookings/" + id, form);

      alert("Booking request submitted successfully!");
      navigate("/my-bookings");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to submit the booking request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f8f3]">

      {/* Navigation */}
      <nav className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="text-2xl font-extrabold tracking-tight text-emerald-800">
            House<span className="text-amber-500">Hunt.</span>
          </Link>

          <Link
            to="/properties"
            className="flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-emerald-700"
          >
            <span>←</span>
            Back to Properties
          </Link>
        </div>
      </nav>

      {/* Page Content */}
      <section className="px-5 py-12 md:py-16">
        {propertyLoading ? <p className="mx-auto max-w-5xl text-sm text-slate-500">Loading property information...</p> : null}
        <div className="mx-auto max-w-5xl">

          <div className="mb-9 text-center">
            <span className="inline-block rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
              Rental Reservation
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-stone-900 md:text-4xl">
              Make Your Booking
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-stone-500 md:text-base">
              You're one step closer to finding your next home.
              Complete the form below to send your booking request.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-[1fr_0.65fr]">

            {/* Booking Form */}
            <div className="rounded-3xl border border-stone-100 bg-white p-6 shadow-sm md:p-9">

              <div className="mb-8">
                <h2 className="text-xl font-bold text-stone-900">
                  Booking Details
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  Choose your preferred rental period.
                </p>
              </div>

              {!user && (
                <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm leading-6 text-amber-800">
                    You need to login before submitting a booking.
                    <Link
                      to="/login"
                      className="ml-1 font-bold underline"
                    >
                      Login here
                    </Link>
                  </p>
                </div>
              )}

              {error && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
                  <p className="text-sm leading-6 text-red-700">
                    {error}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* Start Date */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-stone-700">
                    Start Date
                  </label>

                  <input
                    type="date"
                    name="startDate"
                    required
                    min={minDate}
                    value={form.startDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3.5 text-sm text-stone-700 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                  />

                  <p className="mt-2 text-xs text-stone-400">
                    Select when you want to start renting.
                  </p>
                </div>

                {/* End Date */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-stone-700">
                    End Date
                  </label>

                  <input
                    type="date"
                    name="endDate"
                    required
                    min={form.startDate || minDate}
                    value={form.endDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3.5 text-sm text-stone-700 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                  />

                  <p className="mt-2 text-xs text-stone-400">
                    End date must be after your start date.
                  </p>
                </div>

                {property && rentalUnits > 0 && (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                    <p className="text-sm font-semibold text-emerald-900">Estimated Rental Cost</p>
                    <p className="mt-1 text-xs text-emerald-800">{rentalUnits} {property.pricePeriod === "daily" ? "day" : property.pricePeriod === "monthly" ? "month" : "year"} × ${Number(property.propertyAmt).toLocaleString("en-US")}</p>
                    <p className="mt-2 text-xl font-extrabold text-emerald-800">${(rentalUnits * Number(property.propertyAmt)).toLocaleString("en-US")}</p>
                  </div>
                )}

                {/* Message */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-stone-700">
                    Message to Property Owner
                    <span className="ml-2 font-normal text-stone-400">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    name="message"
                    rows="5"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Introduce yourself or write any questions for the owner..."
                    className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3.5 text-sm text-stone-700 outline-none transition placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={!user || loading || propertyLoading || !property || property.isAvailable !== "Available"}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Submitting Request..." : "Submit Booking Request"}
                  {!loading && <span>→</span>}
                </button>

                <p className="text-center text-xs leading-5 text-stone-400">
                  Please make sure your rental dates are correct before submitting.
                </p>

              </form>
            </div>

            {/* Information Panel */}
            <div className="flex flex-col gap-5">

              <div className="overflow-hidden rounded-3xl bg-emerald-900 p-7 text-white shadow-sm">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                  🏡
                </div>

                <h2 className="text-2xl font-bold leading-snug">
                  Your next home is waiting.
                </h2>

                <p className="mt-3 text-sm leading-6 text-emerald-100">
                  Send a booking request and connect directly with the property owner.
                  Make your next move a little easier with HouseHunt.
                </p>

                <div className="mt-8 border-t border-white/15 pt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                    HouseHunt
                  </p>
                  <p className="mt-1 text-lg font-bold">
                    Find a place to call home.
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-stone-100 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-stone-900">
                  Before You Submit
                </h3>

                <div className="mt-5 space-y-5">

                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      ✓
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-stone-800">
                        Check your dates
                      </p>
                      <p className="mt-1 text-xs leading-5 text-stone-500">
                        Make sure your rental period is correct.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      ✓
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-stone-800">
                        Add a message
                      </p>
                      <p className="mt-1 text-xs leading-5 text-stone-500">
                        Let the owner know if you have any questions.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      ✓
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-stone-800">
                        Wait for confirmation
                      </p>
                      <p className="mt-1 text-xs leading-5 text-stone-500">
                        You can check your booking requests in My Bookings.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>

          <div className="mt-10 text-center">
            <p className="text-xs text-stone-400">
              © {new Date().getFullYear()} HouseHunt. Find your place, feel at home.
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}
