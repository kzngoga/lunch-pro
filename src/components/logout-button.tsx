"use client";

import { useState } from "react";
import { reloadTo, send } from "@/lib/client-api";
import { BigButton } from "./form";

export function LogoutButton() {
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    await send("POST", "/api/auth/sign-out", {});
    await reloadTo("/login");
    setBusy(false);
  }
  return <BigButton variant="outline" onClick={logout} disabled={busy}>{busy ? "Please wait…" : "Log out"}</BigButton>;
}
