import { cache } from "react";
import { getDb } from "@/db";
import { createAuth } from "./create-auth";

export const getAuth = cache(() => createAuth(getDb()));
