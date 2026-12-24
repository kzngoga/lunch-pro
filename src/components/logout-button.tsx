"use client";

import { reloadTo, send } from "@/lib/client-api";
import { BigButton } from "./form";

export function LogoutButton() {
  async function logout() {
    await send("POST", "/api/auth/sign-out", {});
    reloadTo("/login");
  }
  return <BigButton variant="outline" onClick={logout}>Log out</BigButton>;
}
