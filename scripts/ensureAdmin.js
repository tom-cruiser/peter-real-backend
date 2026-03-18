import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const ensureAdmin = async () => {
  const email = (process.env.ADMIN_SEED_EMAIL || "bueccompany@gmail.com").toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || "Admin@12345";
  const name = process.env.ADMIN_SEED_NAME || "BUECC Admin";

  await connectDB();

  let user = await User.findOne({ email }).select("+password");

  if (!user) {
    user = await User.create({
      name,
      email,
      password,
      role: "admin",
    });

    console.log(`Created admin user: ${email}`);
    process.exit(0);
  }

  user.name = name;
  user.password = password;
  user.role = "admin";
  await user.save();

  console.log(`Updated admin user password/role: ${email}`);
  process.exit(0);
};

ensureAdmin().catch((err) => {
  console.error("Failed to ensure admin:", err && err.stack ? err.stack : err);
  process.exit(1);
});
