require("dotenv").config();
const mongoose=require("mongoose");
const bcrypt=require("bcryptjs");
const User=require("./models/UserSchema");

async function createAdmin(){
 try {
  const {ADMIN_NAME,ADMIN_NIK,ADMIN_EMAIL,ADMIN_PHONE,ADMIN_PASSWORD}=process.env;
  if(!ADMIN_NAME||!ADMIN_NIK||!ADMIN_EMAIL||!ADMIN_PHONE||!ADMIN_PASSWORD) throw new Error("Admin environment variables are incomplete");
  if(!/^\d{16}$/.test(ADMIN_NIK)) throw new Error("Admin NIK must contain 16 digits");
  if(ADMIN_PASSWORD.length<8) throw new Error("Admin password must contain at least 8 characters");
  await mongoose.connect(process.env.MONGO_URI);
  const existing=await User.findOne({$or:[{email:ADMIN_EMAIL.toLowerCase()},{nik:ADMIN_NIK}]});
  if(existing) throw new Error("Admin email or NIK is already registered");
  const password=await bcrypt.hash(ADMIN_PASSWORD,10);
  await User.create({name:ADMIN_NAME,nik:ADMIN_NIK,email:ADMIN_EMAIL,password,phone:ADMIN_PHONE,type:"admin",approvalStatus:"approved",granted:"granted"});
  console.log("Admin account created successfully.");
 } catch(error) {
  console.error("Failed to create admin:",error.message);
  process.exitCode=1;
 } finally {
  await mongoose.disconnect();
 }
}
createAdmin();