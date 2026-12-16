
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

const formatMoney = (value) => {
    return "$" + Number(value || 0).toLocaleString("en-US");
};

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-US", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
};

const paymentLabel = (status) => {
    const labels = {
        unpaid: "Unpaid",
        pending_verification: "Pending Verification",
        paid: "Sudah Dibayar",
        rejected: "Payment Rejected"
    };

    return labels[status] || status || "Unpaid";
};

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadingId, setUploadingId] = useState(null);
    const [qrLoadingId, setQrLoadingId] = useState(null);

    const [qrData, setQrData] = useState({});
    const [selectedFiles, setSelectedFiles] = useState({});
    const [messages, setMessages] = useState({});
    const [errors, setErrors] = useState({});

    const loadBookings = async () => {
        try {
            const response = await api.get("/user/bookings");
            setBookings(response.data.bookings || []);
        } catch (error) {
            console.error("Failed to load bookings:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBookings();
    }, []);

    const handleGenerateQR = async (bookingId) => {
        setQrLoadingId(bookingId);

        setErrors((previous) => ({
            ...previous,
            [bookingId]: ""
        }));

        try {
            const response = await api.get(
                `/user/bookings/${bookingId}/payment-qr`
            );

            const payment = response.data.payment;

            if (!payment?.qrImage) {
                throw new Error("QR tidak ditemukan dalam respons server.");
            }

            setQrData((previous) => ({
                ...previous,
                [bookingId]: payment
            }));
        } catch (error) {
            setErrors((previous) => ({
                ...previous,
                [bookingId]:
                    error.response?.data?.message ||
                    error.message ||
                    "Failed to generate the payment QR code."
            }));
        } finally {
            setQrLoadingId(null);
        }
    };

    const handleFileChange = (bookingId, file) => {
        setSelectedFiles((previous) => ({
            ...previous,
            [bookingId]: file
        }));

        setMessages((previous) => ({
            ...previous,
            [bookingId]: ""
        }));

        setErrors((previous) => ({
            ...previous,
            [bookingId]: ""
        }));
    };

    const handlePaymentUpload = async (event, bookingId) => {
        event.preventDefault();

        const file = selectedFiles[bookingId];

        if (!file) {
            setErrors((previous) => ({
                ...previous,
                [bookingId]: "Please select a payment receipt first."
            }));
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setErrors((previous) => ({
                ...previous,
                [bookingId]: "File harus berupa JPG, PNG, atau WEBP."
            }));
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrors((previous) => ({
                ...previous,
                [bookingId]: "Ukuran file maksimal 5 MB."
            }));
            return;
        }

        const formData = new FormData();
        formData.append("paymentProof", file);

        setUploadingId(bookingId);

        setErrors((previous) => ({
            ...previous,
            [bookingId]: ""
        }));

        setMessages((previous) => ({
            ...previous,
            [bookingId]: ""
        }));

        try {
            const response = await api.post(
                `/user/bookings/${bookingId}/payment-proof`,
                formData
            );

            setMessages((previous) => ({
                ...previous,
                [bookingId]:
                    response.data.message ||
                    "Payment receipt submitted successfully."
            }));

            setSelectedFiles((previous) => ({
                ...previous,
                [bookingId]: null
            }));

            setQrData((previous) => {
                const updated = { ...previous };
                delete updated[bookingId];
                return updated;
            });

            await loadBookings();
        } catch (error) {
            setErrors((previous) => ({
                ...previous,
                [bookingId]:
                    error.response?.data?.message ||
                    "Failed to upload payment receipt."
            }));
        } finally {
            setUploadingId(null);
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen bg-stone-50 px-6 py-12">
                <div className="mx-auto max-w-5xl text-center text-slate-500">
                    Loading bookings...
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-stone-50 px-6 py-12">
            <div className="mx-auto max-w-5xl">
                <Link
                    to="/properties"
                    className="font-medium text-emerald-700 hover:text-emerald-800"
                >
                    ← Back to Properties
                </Link>

                <div className="mt-8">
                    <h1 className="text-3xl font-bold text-slate-900">
                        My Bookings
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Track your rental status and property payment information.
                    </p>
                </div>

                {bookings.length === 0 ? (
                    <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
                        <h2 className="font-semibold text-slate-800">
                            No bookings yet.
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            You do not have any property bookings yet.
                        </p>
                    </div>
                ) : (
                    <div className="mt-8 space-y-6">
                        {bookings.map((booking) => {
                            const paymentStatus =
                                booking.paymentStatus || "unpaid";

                            const canPay =
                                booking.bookingStatus === "confirmed" &&
                                ["unpaid", "rejected"].includes(paymentStatus);

                            const amount = Number(booking.paymentAmount || 0);
                            const currentQR = qrData[booking._id];

                            return (
                                <article
                                    key={booking._id}
                                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
                                >
                                    <div className="p-6">
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <h2 className="text-xl font-bold text-slate-900">
                                                    {booking.propertyId?.propertyTitle || "Rental Property"}
                                                </h2>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    {booking.propertyId?.propertyAddress || "Address unavailable"}
                                                </p>
                                            </div>

                                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold capitalize text-emerald-700">
                                                {booking.bookingStatus}
                                            </span>
                                        </div>

                                        <div className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Rental Start
                                                </p>
                                                <p className="mt-1 font-semibold text-slate-800">
                                                    {formatDate(booking.startDate)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Rental End
                                                </p>
                                                <p className="mt-1 font-semibold text-slate-800">
                                                    {formatDate(booking.endDate)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 border-t border-slate-100 pt-5">
                                            <h3 className="font-bold text-slate-900">
                                                Payment Information
                                            </h3>

                                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-sm text-slate-500">
                                                        Total Rental Cost
                                                    </p>
                                                    <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                                                        {formatMoney(amount)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-sm text-slate-500">
                                                        Payment Status
                                                    </p>
                                                    <p className="mt-1 font-semibold text-slate-800">
                                                        {paymentLabel(paymentStatus)}
                                                    </p>
                                                </div>
                                            </div>

                                            {booking.bookingStatus === "pending" && (
                                                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                                    Your booking is awaiting admin approval. You can make the payment once it has been approved.
                                                </p>
                                            )}

                                            {booking.bookingStatus === "cancelled" && (
                                                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                                    Booking ini telah dibatalkan.
                                                </p>
                                            )}

                                            {booking.bookingStatus === "rejected" && (
                                                <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                                    <p className="font-semibold">Booking rejected by admin.</p>
                                                    {booking.bookingRejectionReason && <p className="mt-1">Reason: {booking.bookingRejectionReason}</p>}
                                                    <p className="mt-2">The property remains available if no other booking has been approved. You can view the property and submit a new booking request.</p>
                                                    <Link to={`/properties/${booking.propertyId?._id || booking.propertyId}`} className="mt-3 inline-flex rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800">View Property & Book Again</Link>
                                                </div>
                                            )}

                                            {paymentStatus === "pending_verification" && (
                                                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                                    Your payment receipt has been submitted. Please wait for admin verification.
                                                </p>
                                            )}

                                            {paymentStatus === "paid" && (
                                                <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                                                    <p className="font-semibold">Your payment has been verified by the admin.</p>
                                                    <p className="mt-1">Thank you! You can now rate and review this property.</p>
                                                    {booking.accessCode && <div className="mt-3 rounded-xl border border-emerald-200 bg-white p-3"><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Kode akses / referensi serah terima</p><p className="mt-1 font-mono text-xl font-extrabold tracking-widest text-slate-900">{booking.accessCode}</p><p className="mt-1 text-xs text-slate-500">Tunjukkan kode ini kepada Owner sebagai bukti pembayaran telah diverifikasi.</p></div>}
                                                    <Link to={`/properties/${booking.propertyId?._id || booking.propertyId}`} className="mt-3 inline-flex rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800">Write a Property Review</Link>
                                                </div>
                                            )}

                                            {paymentStatus === "rejected" && (
                                                <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                                    <p className="font-semibold">
                                                        Payment rejected.
                                                    </p>

                                                    {booking.paymentRejectionReason && (
                                                        <p className="mt-1">
                                                            Reason: {booking.paymentRejectionReason}
                                                        </p>
                                                    )}

                                                    <p className="mt-1">
                                                        Please check your payment and upload the correct receipt.
                                                    </p>
                                                </div>
                                            )}

                                            {canPay && amount > 0 && (
                                                <div className="mt-6 rounded-xl border border-emerald-100 p-5">
                                                    <h4 className="font-bold text-slate-900">
                                                        Complete Your Payment
                                                    </h4>

                                                    <p className="mt-2 text-sm text-slate-600">
                                                        Buat QR pembayaran simulasi sesuai nominal tagihan berikut.
                                                    </p>

                                                    <div className="mt-4 rounded-lg bg-slate-50 p-4">
                                                        <p className="text-sm text-slate-500">
                                                            Amount to Pay
                                                        </p>
                                                        <p className="mt-1 text-xl font-extrabold text-emerald-700">
                                                            {formatMoney(amount)}
                                                        </p>
                                                    </div>

                                                    {!currentQR && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleGenerateQR(booking._id)}
                                                            disabled={qrLoadingId === booking._id}
                                                            className="mt-4 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                                                        >
                                                            {qrLoadingId === booking._id
                                                                ? "Membuat QR..."
                                                                : "Bayar Sekarang"}
                                                        </button>
                                                    )}

                                                    {currentQR && (
                                                        <div className="mt-5 rounded-xl border border-slate-200 p-5 text-center">
                                                            <h5 className="font-bold text-slate-900">
                                                                HouseHunt Payment QR
                                                            </h5>

                                                            <p className="mt-1 text-sm text-slate-500">
                                                                Nominal: {formatMoney(currentQR.amount)}
                                                            </p>

                                                            <img
                                                                src={currentQR.qrImage}
                                                                alt="Demo Payment QR"
                                                                className="mx-auto mt-4 w-64 max-w-full rounded-lg border border-slate-200 p-2"
                                                            />

                                                            <a
                                                                href={currentQR.qrImage}
                                                                download={`HouseHunt-QR-${booking._id}.png`}
                                                                className="mt-4 inline-block rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white hover:bg-slate-900"
                                                            >
                                                                Download QR
                                                            </a>

                                                            <p className="mt-3 text-xs text-amber-700">
                                                                QR ini hanya untuk simulasi proyek dan bukan QRIS pembayaran sungguhan.
                                                            </p>
                                                        </div>
                                                    )}

                                                    <div className="mt-6 border-t border-slate-100 pt-5">
                                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                            Upload Payment Proof
                                                        </label>

                                                        <form
                                                            onSubmit={(event) =>
                                                                handlePaymentUpload(event, booking._id)
                                                            }
                                                        >
                                                            <input
                                                                type="file"
                                                                accept="image/jpeg,image/png,image/webp"
                                                                onChange={(event) =>
                                                                    handleFileChange(
                                                                        booking._id,
                                                                        event.target.files?.[0] || null
                                                                    )
                                                                }
                                                                className="block w-full rounded-lg border border-slate-200 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-emerald-700"
                                                            />

                                                            <p className="mt-2 text-xs text-slate-400">
                                                                Format JPG, PNG, atau WEBP. Maksimal 5 MB.
                                                            </p>

                                                            {selectedFiles[booking._id] && (
                                                                <p className="mt-2 text-sm text-slate-600">
                                                                    File: {selectedFiles[booking._id].name}
                                                                </p>
                                                            )}

                                                            <button
                                                                type="submit"
                                                                disabled={uploadingId === booking._id}
                                                                className="mt-4 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                                                            >
                                                                {uploadingId === booking._id
                                                                    ? "Uploading..."
                                                                    : "Submit Payment Proof"}
                                                            </button>
                                                        </form>
                                                    </div>
                                                </div>
                                            )}

                                            {canPay && amount <= 0 && (
                                                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                                    The payment amount is still $0. The QR code cannot be generated. Please check the pricing data and booking calculations in the backend.
                                                </p>
                                            )}

                                            {errors[booking._id] && (
                                                <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                                    {errors[booking._id]}
                                                </p>
                                            )}

                                            {messages[booking._id] && (
                                                <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                                                    {messages[booking._id]}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}
