"use client";

import { reloadTo, send } from "@/lib/client-api";
import { BigButton } from "./form";

async function logout() {
  await send("POST", "/api/auth/sign-out", {});
  await reloadTo("/login");
}

export function LogoutButton() {
  return <BigButton variant="outline" onClick={logout}>Log out</BigButton>;
}
