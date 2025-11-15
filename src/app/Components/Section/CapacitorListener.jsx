"use client";

import { useEffect } from "react";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";

export default function CapacitorListener() {
  useEffect(() => {
    const handler = App.addListener("appUrlOpen", async (event) => {
      try {
        const url = event?.url;
        if (!url) return;

        // Ensure scheme used is your redirect
        if (!url.startsWith("com.eduhush.app://auth")) return;

        // example redirected URL:
        // com.eduhush.app://auth#id_token=XYZ&access_token=ABC&scope=openid%20email%20profile
        const parsed = new URL(url.replace("com.eduhush.app://", "https://dummy/"));
        // We replaced scheme to create a proper URL object; fragment becomes parsed.hash
        // Extract hash (fragment) params
        const fragment = parsed.hash ? parsed.hash.substring(1) : "";
        const params = new URLSearchParams(fragment);
        const idToken = params.get("id_token") || params.get("idtoken");
        const accessToken = params.get("access_token");

        // close browser if open
        try { await Browser.close(); } catch (e) {}

        if (!idToken) {
          console.error("No id_token present in redirect URL", { url, fragment });
          return;
        }

        // send idToken to backend for verification + sign-in
        const res = await fetch("/api/auth/mobile-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });

        if (!res.ok) {
          const txt = await res.text();
          console.error("Mobile login failed:", res.status, txt);
          return;
        }

        const data = await res.json();
        // data: { token: <JWT>, user: {...} }

        // store JWT - for production prefer secure storage (Capacitor Storage or native secure storage)
        localStorage.setItem("AUTH_TOKEN", data.token);
        console.log("Mobile login success:", data.user);

        // optionally redirect inside app
        window.location.href = "/"; // or your authenticated route

      } catch (err) {
        console.error("Error handling appUrlOpen", err);
      }
    });

    return () => {
      handler.remove();
    };
  }, []);

  return null;
}
