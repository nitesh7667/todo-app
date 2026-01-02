import { z } from "zod";
import User from "../model/user.db.js";
import bcrypt from "bcryptjs";
import { generateTokenAndSaveInJWT } from "../jwt/token.js";

const userSchema = z.object({
  email: z.string().email(),
  username: z.string().min(5).max(20),
  password: z.string().min(6).max(10),
});

/* ================= REGISTER ================= */
export const register = async (req, res) => {
  try {
    const validation = userSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ errors: validation.error.errors });
    }

    let { email, username, password } = validation.data;
    email = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      email,
      username,
      password: hashedPassword,
    });

    const token = await generateTokenAndSaveInJWT(newUser._id, res);

    const { password: _, ...safeUser } = newUser._doc;

    res.status(201).json({
      message: "User registered successfully",
      user: safeUser,
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "User not registered" });
  }
};

/* ================= LOGIN ================= */
export const login = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    email = email.toLowerCase().trim();

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = await generateTokenAndSaveInJWT(user._id, res);

    const { password: _, ...safeUser } = user._doc;

    res.status(200).json({
      message: "Login successful",
      user: safeUser,
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login failed" });
  }
};

/* ================= LOGOUT ================= */
export const logOut = async (req, res) => {
  try {
    res.clearCookie("jwt", {
      path: "/",
    });

    res.clearCookie("jwt").status(200).json({ message: "Logout successful" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "error logout user" });
  }
};

/* ================= CHECK AUTH ================= */
export const checkUser = async (req, res) => {
  try {
    const user = req.user; // Set by middleware
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};
