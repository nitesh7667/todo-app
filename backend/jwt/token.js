import jwt from "jsonwebtoken";
import User from "../model/user.db.js"; // 

export const generateTokenAndSaveInJWT = async (userId, res) => {
  if (!process.env.JWT_SECRET_KEY) {
    throw new Error("JWT_SECRET_KEY not defined in .env");
  }

  const token = jwt.sign(
    { userId },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "5d" }
  );

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: false, // production me true
    sameSite: "lax",
    path: "/",
  });

  await User.findByIdAndUpdate(userId, { token });

  return token;
};
