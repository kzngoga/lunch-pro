"use client";

import { useState } from "react";
import { AuthScreen } from "@/components/auth-screen";
import { Form } from "@/components/form";
import { RecoveryCode } from "@/components/recovery-code";
import { reloadTo, send } from "@/lib/client-api";

export function FirstCode() {
  const [code, setCode] = useState<string | null>(null);
  return (
    <AuthScreen title="Protect your account">
      {code ? (
        <RecoveryCode code={code} onDone={() => reloadTo("/")} />
      ) : (
        <>
          <p>As a manager you get a recovery code, to reset your password if you forget it.</p>
          <Form
            submit="Show my code"
            onSubmit={async () => {
              const { data, error } = await send<{ code: string }>("POST", "/api/me/recovery-code", {});
              if (data) setCode(data.code);
              return error;
            }}
          >
            <p className="text-[15px] text-muted-foreground">Have somewhere ready to save it.</p>
          </Form>
        </>
      )}
    </AuthScreen>
  );
}
