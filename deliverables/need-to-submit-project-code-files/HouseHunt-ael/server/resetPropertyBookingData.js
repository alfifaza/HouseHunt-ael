require("dotenv").config();
const mongoose = require("mongoose");
const readline = require("readline");
const Booking = require("./models/BookingSchema");
const Property = require("./models/PropertySchema");

const ask = (question) => new Promise((resolve) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question(question, (answer) => {
    rl.close();
    resolve(answer.trim());
  });
});

async function resetPropertyBookingData() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI belum diatur di file .env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const { host, name } = mongoose.connection;

  console.log("\nTarget database:");
  console.log(`Host     : ${host}`);
  console.log(`Database : ${name}`);

  const [bookingCount, propertyCount] = await Promise.all([
    Booking.countDocuments(),
    Property.countDocuments(),
  ]);

  console.log(`\nData yang akan dihapus: ${bookingCount} booking dan ${propertyCount} properti.`);
  console.log("Akun User/Admin/Owner/Renter dan struktur collection tidak akan dihapus.");

  const confirmation = await ask('\nKetik HAPUS untuk melanjutkan: ');
  if (confirmation !== "HAPUS") {
    console.log("Dibatalkan. Tidak ada data yang dihapus.");
    return;
  }

  // Hapus booking terlebih dahulu karena mengacu pada data properti.
  const bookingResult = await Booking.deleteMany({});
  const propertyResult = await Property.deleteMany({});

  console.log("\nSelesai.");
  console.log(`Booking dihapus : ${bookingResult.deletedCount}`);
  console.log(`Properti dihapus: ${propertyResult.deletedCount}`);
  console.log("Data user dan struktur database tetap dipertahankan.");
}

resetPropertyBookingData()
  .catch((error) => {
    console.error("Gagal menghapus data:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
