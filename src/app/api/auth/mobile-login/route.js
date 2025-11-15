import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectToMongoDb } from "@/app/mongoDb";
import User from "@/models/User";

const GOOGLE_CLIENT_ID_MOBILE = process.env.GOOGLE_CLIENT_ID_MOBILE;
const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET;

export async function POST(req) {
  try {
    const body = await req.json();
    const idToken = body?.idToken;

    if (!idToken) {
      return NextResponse.json({ error: "Missing idToken" }, { status: 400 });
    }

    // 🔍 Validate with Google's tokeninfo endpoint
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );

    if (!verifyRes.ok) {
      return NextResponse.json({ error: "Invalid Google token" }, { status: 401 });
    }

    const payload = await verifyRes.json();

    // Validate audience
    if (payload.aud !== GOOGLE_CLIENT_ID_MOBILE) {
      return NextResponse.json({ error: "Invalid token audience" }, { status: 401 });
    }

    if (!payload.email) {
      return NextResponse.json({ error: "Email missing from Google token" }, { status: 400 });
    }

    await connectToMongoDb();

    // Split Google full name → firstName & lastName
    const fullName = payload.name || "";
    const nameParts = fullName.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    // 🔍 Check if user exists
    let user = await User.findOne({ email: payload.email });

    if (!user) {
      // Create new user
      user = await User.create({
        email: payload.email,
        firstName,
        lastName,
        profilePicture: payload.picture || "",
        bio: "",
        isAdmin: false,
      });
    } else {
      // Update details if changed
      const updateData = {};
      if (firstName !== user.firstName) updateData.firstName = firstName;
      if (lastName !== user.lastName) updateData.lastName = lastName;
      if (payload.picture && payload.picture !== user.profilePicture)
        updateData.profilePicture = payload.picture;

      if (Object.keys(updateData).length > 0) {
        await User.updateOne({ _id: user._id }, { $set: updateData });
      }
    }

    // Create JWT for mobile app
    const tokenPayload = {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isAdmin: user.isAdmin || false,
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "30d" });

    return NextResponse.json(
      {
        token,
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profilePicture: user.profilePicture || "",
          isAdmin: user.isAdmin,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("mobile-login error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
