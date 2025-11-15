"use client";

import { Browser } from "@capacitor/browser";
import { useState } from "react";

export default function LoginMPage() {
  const [loading, setLoading] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID_MOBILE || ""; // expose via NEXT_PUBLIC_*
  const redirectUri = "com.eduhush.app://auth";

  const handleGoogleLogin = async () => {
    if (!clientId) {
      alert("Missing Google client id (NEXT_PUBLIC_GOOGLE_CLIENT_ID_MOBILE)");
      return;
    }
    setLoading(true);

    // We request id_token (and optionally access_token). response_type=id_token token
    // scope must include openid email profile for id_token to contain these claims
    const nonce = Math.random().toString(36).substring(2, 15); // simple nonce; you can store+validate if desired
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth` +
      `?client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=id_token%20token` +
      `&scope=${encodeURIComponent("openid email profile")}` +
      `&nonce=${encodeURIComponent(nonce)}` +
      `&prompt=select_account`;

    // Open system browser for OAuth
    try {
      await Browser.open({ url: authUrl });
      // The user will complete login in browser. The appUrlOpen listener will capture redirect.
    } catch (err) {
      console.error("Failed to open browser:", err);
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Login</h1>
      <button onClick={handleGoogleLogin} disabled={loading}>
        {loading ? "Opening..." : "Sign in with Google"}
      </button>
    </div>
  );
}
