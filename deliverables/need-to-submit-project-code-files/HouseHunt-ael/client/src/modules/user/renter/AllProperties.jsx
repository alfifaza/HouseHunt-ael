
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Home,
  MapPin,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ArrowUpRight,
  X,
  Building2,
  RefreshCw,
  BedDouble,
  ChevronDown,
  UserRound,
  LogOut,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

const fallbackImage =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80";

const formatPrice = (amount) =>
  `$${Number(amount || 0).toLocaleString("en-US")}`;

const formatPeriod = (period) => {
  const periods = {
    daily: "day",
    monthly: "month",
    yearly: "year",
  };

  return periods[period] || "month";
};

const getImageUrl = (image) => {
  if (!image) return fallbackImage;
  if (image.startsWith("http")) return image;

  const serverUrl = api.defaults.baseURL.replace(/\/api\/?$/, "");
  return `${serverUrl}${image.startsWith("/") ? image : `/${image}`}`;
};

export default function AllProperties() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dashboardPath = user?.type === "admin" ? "/admin/dashboard" : user?.type === "owner" ? "/owner/dashboard" : "/renter/dashboard";
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );

  const [type, setType] = useState("All types");
  const [furnishing, setFurnishing] = useState("All conditions");
  const [sort, setSort] = useState("recommended");

  // Get available properties from backend
  useEffect(() => {
    let active = true;

    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/user/properties");

        if (active) {
          setProperties(response.data.properties || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load properties. Please check your connection."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProperties();

    return () => {
      active = false;
    };
  }, []);

  // Filter and sort properties
  const filteredProperties = useMemo(() => {
    let result = properties.filter((property) => {
      const keyword = search.toLowerCase().trim();

      const searchableText = [
        property.propertyType,
        property.propertyAddress,
        property.additionalInfo,
        property.furnishingStatus,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !keyword || searchableText.includes(keyword);

      const matchesType =
        type === "All types" || property.propertyType === type;

      const matchesFurnishing =
        furnishing === "All conditions" ||
        property.furnishingStatus === furnishing;

      return matchesSearch && matchesType && matchesFurnishing;
    });

    if (sort === "low") {
      result = [...result].sort(
        (a, b) => Number(a.propertyAmt) - Number(b.propertyAmt)
      );
    }

    if (sort === "high") {
      result = [...result].sort(
        (a, b) => Number(b.propertyAmt) - Number(a.propertyAmt)
      );
    }

    return result;
  }, [properties, search, type, furnishing, sort]);

  const handleSearch = (e) => {
    e.preventDefault();

    const nextParams = new URLSearchParams(searchParams);

    if (search.trim()) {
      nextParams.set("search", search.trim());
    } else {
      nextParams.delete("search");
    }

    setSearchParams(nextParams);
  };

  const clearFilters = () => {
    setSearch("");
    setType("All types");
    setFurnishing("All conditions");
    setSort("recommended");
    setSearchParams({});
  };

  const hasFilters =
    search || type !== "All types" || furnishing !== "All conditions";

  return (
    <main className="min-h-screen bg-[#FAFAF7] text-[#26352D]">

      {/* NAVBAR */}
      <nav className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">

          <Link to={user ? dashboardPath : "/"} className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315C46] text-white">
              <Home size={21} />
            </div>

            <span className="text-xl font-extrabold">
              House<span className="text-[#548568]">Hunt.</span>
            </span>
          </Link>

          <div className="flex items-center gap-5 text-sm font-medium">
            {user ? (
              <>
                <Link to={dashboardPath} className="text-slate-500 transition hover:text-[#315C46]">Dashboard</Link>
                <Link to="/properties" className="font-bold text-[#315C46]">Explore Properties</Link>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((open) => !open)}
                    aria-expanded={profileMenuOpen}
                    aria-label="Buka menu profil"
                    className="profile-trigger flex items-center gap-3 rounded-full border border-stone-200 bg-stone-50 py-1.5 pl-2 pr-4 text-left transition hover:-translate-y-0.5 hover:border-[#9BB7A2] hover:bg-[#F4F8F3] hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DDE9DF] text-sm font-bold uppercase text-[#315C46]">
                      {(user?.name || "U").trim().charAt(0)}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="max-w-36 truncate text-sm font-bold text-[#26352D]">{user?.name || "Pengguna"}</p>
                      <p className="text-[11px] font-semibold capitalize text-slate-500">{user?.type === "renter" ? "Renter" : user?.type || "User"}</p>
                    </div>
                    <ChevronDown size={15} className={`text-[#548568] transition-transform ${profileMenuOpen ? "rotate-180" : ""}`} />
                  </button>
                  {profileMenuOpen && (
                    <div className="profile-menu absolute right-0 top-full z-30 mt-3 w-56 rounded-2xl border border-stone-100 bg-white p-2 shadow-2xl">
                      <div className="rounded-xl bg-[#f1f6f0] px-3 py-3">
                        <p className="truncate text-sm font-bold text-[#26352D]">{user?.name || "Pengguna"}</p>
                        <p className="text-xs capitalize text-slate-500">{user?.type || "User"}</p>
                      </div>
                      <Link to={dashboardPath} onClick={() => setProfileMenuOpen(false)} className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-600 transition hover:bg-[#f3f7f2] hover:text-[#315C46]"><UserRound size={16}/> My Dashboard</Link>
                      <button
                        onClick={() => { setProfileMenuOpen(false); logout(); navigate("/", { replace: true }); }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                      ><LogOut size={16}/> Logout</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/" className="text-slate-500 transition hover:text-[#315C46]">Home</Link>
                <Link to="/properties" className="font-bold text-[#315C46]">Properties</Link>
                <Link to="/login" className="hidden rounded-full bg-[#315C46] px-6 py-3 text-white transition hover:bg-[#244735] sm:block">Login</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="explore-hero relative overflow-hidden px-5 py-16 text-white sm:py-20">
        <div className="relative z-10 mx-auto max-w-7xl">

          <p className="hero-eyebrow text-xs font-bold tracking-[0.2em] text-green-200">
            THE HOUSEHUNT COLLECTION
          </p>

          <h1 className="mt-5 text-5xl font-extrabold tracking-tight sm:text-6xl">
            Find your <span className="font-serif italic text-[#D9E6C7]">place.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-green-100 sm:text-base">
            Explore available rental properties and discover a
            comfortable space that feels just right for you.
          </p>

          {/* SEARCH */}
          <form
            onSubmit={handleSearch}
            className="mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-xl sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search size={21} className="shrink-0 text-[#548568]" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search location, property, or keyword..."
                className="w-full border-0 bg-transparent py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#315C46] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#244735]"
            >
              Search Properties
            </button>
          </form>

        </div>
      </section>

      {/* PROPERTY CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">

        {/* SECTION HEADING */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#548568]">
              DISCOVER YOUR NEXT HOME
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore properties
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Find a space that matches your lifestyle.
            </p>
          </div>

          <div className="rounded-xl bg-white px-5 py-3 text-sm shadow-sm">
            <span className="font-bold text-[#315C46]">
              {loading ? "..." : filteredProperties.length}
            </span>
            <span className="ml-2 text-slate-500">
              properties found
            </span>
          </div>

        </div>

        {/* FILTER TOOLBAR */}
        <div className="mt-9 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">

          <div className="mb-4 flex items-center gap-2 text-sm font-bold">
            <SlidersHorizontal size={18} className="text-[#548568]" />
            Filter and sort
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

            <label className="flex flex-col gap-2 text-xs font-semibold text-slate-500">
              Property type

              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-[#FAFAF7] px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#548568]"
              >
                <option>All types</option>
                <option>Apartment</option>
                <option>House</option>
                <option>Villa</option>
                <option>Kost/Studio</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-xs font-semibold text-slate-500">
              Furnishing

              <select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-[#FAFAF7] px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#548568]"
              >
                <option>All conditions</option>
                <option>Furnished</option>
                <option>Semi-Furnished</option>
                <option>Unfurnished</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-2">
                <ArrowUpDown size={14} />
                Sort by
              </span>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-[#FAFAF7] px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#548568]"
              >
                <option value="recommended">Recommended</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>

          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#548568] hover:text-[#315C46]"
            >
              <X size={15} />
              Clear filters
            </button>
          )}

        </div>

        {/* ERROR */}
        {error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <p className="font-bold">Something went wrong</p>
            <p className="mt-2">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-2 font-bold underline"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="h-56 bg-stone-200" />
                <div className="space-y-4 p-5">
                  <div className="h-3 w-1/3 rounded bg-stone-200" />
                  <div className="h-5 w-2/3 rounded bg-stone-200" />
                  <div className="h-3 w-full rounded bg-stone-200" />
                  <div className="h-5 w-1/2 rounded bg-stone-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredProperties.length === 0 && (
          <div className="mt-10 rounded-3xl border border-stone-200 bg-white px-6 py-16 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EDF4EE] text-[#548568]">
              <Building2 size={30} />
            </div>

            <h3 className="mt-6 text-2xl font-bold">
              No properties found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              {properties.length > 0
                ? "Try changing your search keyword or filters to find other properties."
                : "There are currently no available properties. Please check again later."}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-full bg-[#315C46] px-7 py-3 text-sm font-bold text-white hover:bg-[#244735]"
              >
                Clear all filters
              </button>
            )}

          </div>
        )}

        {/* PROPERTY GRID */}
        {!loading && !error && filteredProperties.length > 0 && (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {filteredProperties.map((property) => (
              <article
                key={property._id}
                className="property-card group overflow-hidden rounded-2xl border border-stone-200 bg-white transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >

                {/* IMAGE */}
                <Link
                  to={`/properties/${property._id}`}
                  className="relative block h-60 overflow-hidden bg-stone-100"
                >
                  <img
                    src={getImageUrl(property.propertyImage)}
                    alt={property.propertyTitle || "Rental property"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackImage;
                    }}
                    className="property-photo h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-[#315C46]">
                    {property.propertyType}
                  </span>

                  <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#315C46] shadow-md transition group-hover:bg-[#315C46] group-hover:text-white">
                    <ArrowUpRight size={20} />
                  </span>
                </Link>

                {/* CARD BODY */}
                <div className="p-5">

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#548568]">
                      {property.furnishingStatus || "Rental property"}
                    </span>

                    <span className="text-xs text-slate-400">
                      Available
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-bold text-[#26352D]">
                    {property.propertyTitle || "Untitled Property"}
                  </h3>

                  <p className="mt-3 flex min-h-10 items-start gap-2 text-sm leading-6 text-slate-500">
                    <MapPin
                      size={17}
                      className="mt-1 shrink-0 text-[#548568]"
                    />
                    <span>{property.propertyAddress}</span>
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <BedDouble size={16} className="text-[#548568]" />
                    {property.furnishingStatus || "Condition not specified"}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-100 pt-5">

                    <div className="min-w-0">
                      <p className="text-lg font-extrabold text-[#315C46]">
                        {formatPrice(property.propertyAmt)}
                      </p>
                      <p className="text-xs text-slate-400">
                        / {formatPeriod(property.pricePeriod)}
                      </p>
                    </div>

                    <Link
                      to={`/properties/${property._id}`}
                      className="shrink-0 rounded-full bg-[#EDF4EE] px-4 py-3 text-xs font-bold text-[#315C46] transition hover:bg-[#315C46] hover:text-white"
                    >
                      View Details
                    </Link>

                  </div>
                </div>
              </article>
            ))}

          </div>
        )}

      </section>

      {/* FOOTER */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">

          <Link to="/" className="text-xl font-extrabold">
            House<span className="text-[#548568]">Hunt.</span>
          </Link>

          <p className="text-xs text-slate-500">
            © 2026 HouseHunt. Find a place to call home.
          </p>

          <Link
            to="/"
            className="text-sm font-semibold text-[#315C46]"
          >
            Back to home
          </Link>

        </div>
      </footer>

    </main>
  );
}
