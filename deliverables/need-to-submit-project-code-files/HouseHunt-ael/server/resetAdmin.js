require("dotenv").config();
const mongoose=require("mongoose");
const bcrypt=require("bcryptjs");
const readline=require("readline");
const User=require("./models/UserSchema");

const rl=readline.createInterface({input:process.stdin,output:process.stdout});
rl.question("Masukkan password Admin baru: ",async(password)=>{
  rl.close();
  try{
    if(password.length<8) throw new Error("Password minimal 8 karakter");
    await mongoose.connect(process.env.MONGO_URI);
    const user=await User.findOne({email:"admin@gmail.com",type:"admin"});
    if(!user) throw new Error("Akun Admin tidak ditemukan");
    user.password=await bcrypt.hash(password,10);
    user.approvalStatus="approved";
    user.granted="granted";
    await user.save();
    console.log("Password Admin berhasil diperbarui!");
  }catch(error){console.error("Gagal:",error.message);process.exitCode=1;}
  finally{await mongoose.disconnect();}
});