import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";

export default function ForgotPassword() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <Link to="/login" className="flex items-center gap-2 text-sm text-slate-500">
          <ArrowLeft size={18} /> Back to Login
        </Link>
        <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Mail size={28} />
        </div>
        <h1 className="mt-6 text-3xl font-bold">Password Recovery</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Email password reset is unavailable because the email delivery service has not been configured.
          Untuk sementara, silakan hubungi administrator HouseHunt untuk bantuan akses akun.
        </p>
        <Link to="/login" className="mt-8 block rounded-xl bg-emerald-700 py-3 text-center font-semibold text-white hover:bg-emerald-800">
          Return to Login
        </Link>
      </section>
    </main>
  );
}
