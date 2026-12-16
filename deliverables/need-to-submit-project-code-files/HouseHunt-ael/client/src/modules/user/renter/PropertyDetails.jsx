
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Home,
  Sofa,
  UserRound,
  Phone,
  CalendarDays,
  ShieldCheck,
  Info,
  CheckCircle2,
  Star,
  Send,
  MessageSquare,
} from "lucide-react";
import api from "../../../services/api";
import PropertyChat from "../../../components/PropertyChat";
import { useAuth } from "../../../context/AuthContext";

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const isRenter = user?.type === "renter";

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loadingReviews, setLoadingReviews] = useState(true);

  // Renter booking states
  const [myBookings, setMyBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Review form states
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // ==========================================
  // LOAD PROPERTY DETAILS
  // ==========================================
  useEffect(() => {
    setLoading(true);
    setImageError(false);

    api
      .get("/user/properties/" + id)
      .then((res) => setProperty(res.data.property))
      .catch((err) => {
        console.error("Failed to load property:", err);
        setProperty(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // ==========================================
  // LOAD PROPERTY REVIEWS
  // ==========================================
  const fetchReviews = async () => {
    try {
      setLoadingReviews(true);

      const res = await api.get(`/user/properties/${id}/reviews`);

      setReviews(res.data.reviews || []);
      setAverageRating(Number(res.data.averageRating || 0));
      setTotalReviews(Number(res.data.totalReviews || 0));
    } catch (error) {
      console.error("Failed to load reviews:", error);
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  };

  // ==========================================
  // LOAD RENTER BOOKINGS
  // ==========================================
  const fetchMyBookings = async () => {
    try {
      setLoadingBookings(true);

      const res = await api.get("/user/bookings");
      const bookings = res.data.bookings || [];

      setMyBookings(bookings);

      // Find eligible paid booking for this property
      const eligibleBooking = bookings.find((booking) => {
        const bookingPropertyId =
          typeof booking.propertyId === "object"
            ? booking.propertyId?._id
            : booking.propertyId;

        const alreadyReviewed = reviews.some(
          (item) =>
            String(item.bookingId) === String(booking._id)
        );

        return (
          String(bookingPropertyId) === String(id) &&
          booking.bookingStatus === "confirmed" &&
          booking.paymentStatus === "paid" &&
          !alreadyReviewed
        );
      });

      setSelectedBooking(eligibleBooking || null);
    } catch (error) {
      // Guests may not have access to their booking history
      console.log("Renter booking history is unavailable:", error);
      setMyBookings([]);
      setSelectedBooking(null);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  useEffect(() => {
    if (isRenter) {
      fetchMyBookings();
    } else {
      setMyBookings([]);
      setSelectedBooking(null);
      setLoadingBookings(false);
    }
  }, [id, reviews, isRenter]);

  // ==========================================
  // SUBMIT REVIEW
  // ==========================================
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    setReviewMessage("");
    setReviewError("");

    if (!selectedBooking) {
      setReviewError("No eligible paid booking found for this property.");
      return;
    }

    if (rating < 1 || rating > 5) {
      setReviewError("Please select a rating between 1 and 5 stars.");
      return;
    }

    if (reviewText.trim().length < 3) {
      setReviewError("Your review must contain at least 3 characters.");
      return;
    }

    if (reviewText.trim().length > 1000) {
      setReviewError("Your review cannot exceed 1000 characters.");
      return;
    }

    try {
      setSubmittingReview(true);

      await api.post(
        `/user/bookings/${selectedBooking._id}/review`,
        {
          rating,
          review: reviewText.trim(),
        }
      );

      setReviewMessage("Your review has been submitted successfully!");
      setRating(0);
      setHoverRating(0);
      setReviewText("");
      setSelectedBooking(null);

      await fetchReviews();
    } catch (error) {
      console.error("Submit review error:", error);

      setReviewError(
        error.response?.data?.message ||
          "Failed to submit your review. Please try again."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  // ==========================================
  // PROPERTY IMAGE AND PRICE
  // ==========================================
  const imageUrl =
    typeof property?.propertyImage === "string"
      ? property.propertyImage.startsWith("http")
        ? property.propertyImage
        : `${api.defaults.baseURL.replace(/\/api\/?$/, "")}${property.propertyImage.startsWith("/") ? property.propertyImage : `/${property.propertyImage}`}`
      : "";

  const price = Number(property?.propertyAmt || 0).toLocaleString("en-US");

  // ==========================================
  // LOADING STATE
  // ==========================================
  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8faf7] px-5 py-10">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-8 h-5 w-40 rounded bg-gray-200" />
          <div className="h-80 rounded-3xl bg-gray-200 md:h-[450px]" />
          <div className="mt-8 h-8 w-2/3 rounded bg-gray-200" />
          <div className="mt-4 h-5 w-1/2 rounded bg-gray-200" />
          <div className="mt-8 h-32 rounded-2xl bg-gray-200" />
        </div>
      </main>
    );
  }

  // ==========================================
  // PROPERTY NOT FOUND
  // ==========================================
  if (!property) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8faf7] px-5">
        <div className="max-w-md rounded-3xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
            <Home size={30} className="text-emerald-700" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Property Not Found
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Sorry, this property may have been removed or is currently
            unavailable.
          </p>

          <Link
            to="/properties"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800"
          >
            <ArrowLeft size={18} />
            Back to Properties
          </Link>
        </div>
      </main>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================
  return (
    <main className="min-h-screen bg-[#f8faf7] text-gray-800">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700">
              <Home size={21} className="text-white" />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-gray-900">
              House<span className="text-emerald-700">Hunt</span>
            </span>
          </Link>

          <Link
            to="/properties"
            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            <ArrowLeft size={17} />
            <span>Back to Properties</span>
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-400">
          <Link to="/" className="transition hover:text-emerald-700">
            Home
          </Link>

          <span>/</span>

          <Link to="/properties" className="transition hover:text-emerald-700">
            Properties
          </Link>

          <span>/</span>

          <span className="font-medium text-emerald-700">Details</span>
        </div>

        {/* Property Image */}
        <section className="relative overflow-hidden rounded-3xl bg-emerald-50 shadow-sm">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={property.propertyTitle || "Property"}
              onError={() => setImageError(true)}
              className="h-[280px] w-full object-cover sm:h-[380px] md:h-[500px]"
            />
          ) : (
            <div className="flex h-[280px] flex-col items-center justify-center gap-3 text-emerald-700 sm:h-[380px] md:h-[500px]">
              <Home size={65} strokeWidth={1.2} />
              <p className="text-sm font-medium">
                Property image unavailable
              </p>
            </div>
          )}

          <div className="absolute left-5 top-5">
            <span className="rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-emerald-800 shadow-sm">
              {property.propertyType || "Property"}
            </span>
          </div>
        </section>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left Information */}
          <div>
            {/* Property Heading */}
            <div className="border-b border-gray-200 pb-7">
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
                Property Details
              </p>

              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-gray-900 md:text-4xl">
                {property.propertyTitle || "Untitled Property"}
              </h1>

              <p className="mt-4 flex items-start gap-2 text-gray-500">
                <MapPin
                  size={19}
                  className="mt-0.5 shrink-0 text-emerald-700"
                />

                <span>
                  {property.propertyAddress || "Address unavailable"}
                </span>
              </p>

              {/* Rating Summary */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 text-amber-500">
                  <Star size={20} fill="currentColor" />
                  <span className="font-bold text-gray-900">
                    {averageRating.toFixed(1)}
                  </span>
                </div>

                <span className="text-sm text-gray-400">
                  {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                </span>
              </div>
            </div>

            {/* Information Cards */}
            <section className="py-8">
              <h2 className="text-xl font-bold text-gray-900">
                Property Information
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <Home size={22} className="text-emerald-700" />
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Property Type</p>
                    <p className="mt-1 font-bold text-gray-800">
                      {property.propertyType || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <Sofa size={22} className="text-emerald-700" />
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Furnishing</p>
                    <p className="mt-1 font-bold text-gray-800">
                      {property.furnishingStatus || "Not specified"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Description */}
            <section className="border-t border-gray-200 py-8">
              <div className="flex items-center gap-2">
                <Info size={20} className="text-emerald-700" />

                <h2 className="text-xl font-bold text-gray-900">
                  About This Property
                </h2>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-gray-600">
                {property.additionalInfo ||
                  "No additional information is available for this property."}
              </p>
            </section>

            {/* Owner Information */}
            <section className="border-t border-gray-200 py-8">
              <h2 className="text-xl font-bold text-gray-900">
                Owner Information
              </h2>

              <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                    <UserRound size={26} className="text-emerald-700" />
                  </div>

                  <div>
                    <p className="font-bold text-gray-900">
                      {property.ownerName || "Property Owner"}
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Property Owner
                    </p>
                  </div>
                </div>

                {property.ownerContact && (
                  <div className="mt-5 flex items-center gap-3 border-t border-gray-100 pt-5">
                    <Phone size={18} className="text-emerald-700" />

                    <span className="text-sm text-gray-600">
                      {property.ownerContact}
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* ======================================
                REVIEW SECTION
            ====================================== */}
            <section className="border-t border-gray-200 py-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                  <MessageSquare
                    size={21}
                    className="text-emerald-700"
                  />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Renter Reviews
                  </h2>

                  <p className="mt-1 text-sm text-gray-400">
                    Reviews from renters who have completed payment.
                  </p>
                </div>
              </div>

              {/* Rating Overview */}
              <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-4xl font-extrabold text-gray-900">
                      {averageRating.toFixed(1)}
                    </p>

                    <div className="mt-2 flex items-center gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={17}
                          fill={
                            star <= Math.round(averageRating)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-sm text-gray-400">
                      Based on {totalReviews} reviews
                    </p>
                  </div>
                </div>
              </div>

              {/* Review Form */}
              {!loadingBookings && selectedBooking && (
                <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6">
                  <h3 className="text-lg font-bold text-gray-900">
                    Write Your Review
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Share your experience after renting this property.
                  </p>

                  <form onSubmit={handleSubmitReview} className="mt-5">
                    <label className="text-sm font-semibold text-gray-700">
                      Your Rating
                    </label>

                    <div className="mt-3 flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="transition hover:scale-110"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            size={32}
                            className={
                              star <= (hoverRating || rating)
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-300"
                            }
                          />
                        </button>
                      ))}

                      <span className="ml-2 text-sm text-gray-500">
                        {rating > 0 ? `${rating}/5` : "Select a rating"}
                      </span>
                    </div>

                    <label
                      htmlFor="reviewText"
                      className="mt-6 block text-sm font-semibold text-gray-700"
                    >
                      Your Review
                    </label>

                    <textarea
                      id="reviewText"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Tell us about your experience..."
                      rows={4}
                      maxLength={1000}
                      className="mt-2 w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {reviewText.length}/1000 characters
                    </p>

                    {reviewError && (
                      <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                        {reviewError}
                      </div>
                    )}

                    {reviewMessage && (
                      <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {reviewMessage}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      <Send size={17} />

                      {submittingReview
                        ? "Submitting..."
                        : "Submit Review"}
                    </button>
                  </form>
                </div>
              )}

              {/* Review Success Message */}
              {reviewMessage && !selectedBooking && (
                <div className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {reviewMessage}
                </div>
              )}

              {/* Reviews List */}
              <div className="mt-7 space-y-4">
                {loadingReviews ? (
                  <div className="rounded-2xl bg-white p-6 text-sm text-gray-400">
                    Loading reviews...
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
                    <MessageSquare
                      size={32}
                      className="mx-auto text-gray-300"
                    />

                    <p className="mt-3 font-semibold text-gray-700">
                      No reviews yet
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Be the first renter to share your experience.
                    </p>
                  </div>
                ) : (
                  reviews.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                            <UserRound
                              size={21}
                              className="text-emerald-700"
                            />
                          </div>

                          <div>
                            <p className="font-bold text-gray-900">
                              {item.userName ||
                                item.userId?.name ||
                                "Renter"}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleDateString(
                                    "en-US",
                                    {
                                      day: "numeric",
                                      month: "long",
                                      year: "numeric",
                                    }
                                  )
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-amber-400">
                          <Star size={15} fill="currentColor" />

                          <span className="text-sm font-bold text-gray-800">
                            {item.rating}/5
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            className={
                              star <= item.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-200"
                            }
                          />
                        ))}
                      </div>

                      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                        {item.review}
                      </p>

                      {/* Owner Reply */}
                      {item.ownerReply && (
                        <div className="mt-5 rounded-xl border-l-4 border-emerald-600 bg-emerald-50 p-4">
                          <p className="text-sm font-bold text-emerald-800">
                            Owner Response
                          </p>

                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
                            {item.ownerReply}
                          </p>

                          {item.ownerReplyAt && (
                            <p className="mt-2 text-xs text-gray-400">
                              {new Date(
                                item.ownerReplyAt
                              ).toLocaleDateString("en-US")}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Booking Eligibility Info */}
              {!loadingBookings &&
                !selectedBooking &&
                !reviewMessage &&
                myBookings.length === 0 && (
                  <p className="mt-5 text-center text-xs text-gray-400">
                    Log in and complete a verified booking to submit a review.
                  </p>
                )}
            </section>
          </div>

          {/* Booking Card */}
          <aside>
            <div className="sticky top-24 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-7">
              <p className="text-sm font-medium text-gray-400">
                Rental Price
              </p>

              <div className="mt-2 flex flex-wrap items-baseline gap-2">
                <span className="text-3xl font-extrabold text-emerald-700">
                  $ {price}
                </span>
              </div>

              {property.pricePeriod && (
                <p className="mt-1 text-sm text-gray-400">
                  per {property.pricePeriod}
                </p>
              )}

              <div className="my-6 border-t border-gray-100" />

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="text-emerald-600" />

                  <span className="text-sm text-gray-600">
                    Property information available
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldCheck size={19} className="text-emerald-600" />

                  <span className="text-sm text-gray-600">
                    Direct booking through HouseHunt
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays size={19} className="text-emerald-600" />

                  <span className="text-sm text-gray-600">
                    Continue to booking form
                  </span>
                </div>
              </div>

              {property.isAvailable === "Available" && isRenter ? (
                <>
                  <Link
                    to={"/booking/" + property._id}
                    className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-xl"
                  >
                    Book This Property
                    <ArrowLeft className="rotate-180" size={18} />
                  </Link>
                  <p className="mt-4 text-center text-xs leading-5 text-gray-400">Continue to the booking page to submit your rental request.</p>
                </>
              ) : property.isAvailable !== "Available" ? (
                <p className="mt-8 rounded-xl bg-amber-50 p-4 text-center text-sm font-semibold text-amber-800">This property is currently rented and unavailable for new bookings. You can still view its reviews.</p>
              ) : !user ? (
                <>
                  <Link to="/login" state={{ from: "/booking/" + property._id }} className="mt-8 flex w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white transition hover:bg-emerald-800">Log In to Book</Link>
                  <p className="mt-3 text-center text-xs leading-5 text-gray-400">Please log in as a renter to submit a booking request.</p>
                </>
              ) : user?.type === "owner" ? (
                <p className="mt-8 rounded-xl bg-slate-100 p-4 text-center text-sm font-semibold text-slate-600">Owner accounts can manage properties but cannot make bookings.</p>
              ) : user?.type === "admin" ? (
                <p className="mt-8 rounded-xl bg-slate-100 p-4 text-center text-sm font-semibold text-slate-600">Admins cannot book properties.</p>
              ) : (
                <Link to="/login" className="mt-8 flex w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white">Log in as a renter to book</Link>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Direct owner chat: available to every authenticated renter, even before booking. */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {isRenter ? (
          <PropertyChat propertyId={property?._id} />
        ) : !user ? (
          <section className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900"><MessageSquare size={20} className="text-emerald-700" /> Ingin bertanya kepada owner?</h3>
                <p className="mt-1 text-sm text-slate-600">Log in as a renter to chat directly with the owner, even before submitting a booking request.</p>
              </div>
              <Link to="/login" state={{ from: `/properties/${id}` }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-emerald-800">Log In to Chat</Link>
            </div>
          </section>
        ) : null}
      </div>

      {/* Footer */}
      <footer className="mt-12 border-t border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-7 text-center sm:flex-row sm:px-8 sm:text-left">
          <p className="text-sm font-bold text-gray-800">
            House<span className="text-emerald-700">Hunt</span>
          </p>

          <p className="text-xs text-gray-400">
            Find a place that feels like home.
          </p>
        </div>
      </footer>
    </main>
  );
}
