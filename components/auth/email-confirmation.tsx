"use client";

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function EmailConfirmation() {
  const [error, setError] = useState(false);

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = fragment.get("access_token");
    const refreshToken = fragment.get("refresh_token");
    if (!accessToken || !refreshToken) {
      if (fragment.has("error")) {
        window.history.replaceState(null, "", window.location.pathname);
        queueMicrotask(() => setError(true));
      }
      return;
    }

    window.history.replaceState(null, "", window.location.pathname);
    const supabase = createBrowserSupabaseClient();
    void supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error: sessionError }) => {
        if (sessionError) setError(true);
        else window.location.replace("/onboarding");
      })
      .catch(() => setError(true));
  }, []);

  return error ? <p role="alert" className="confirmation-error">This confirmation link has expired or could not be used. Please log in or sign up again.</p> : null;
}
