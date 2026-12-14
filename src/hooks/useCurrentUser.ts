"use client";

import { useEffect, useState } from "react";

type CurrentUser = {
  id: string;
  fullName: string;
};

export function useCurrentUser(): CurrentUser | null {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    let ignore = false;

    fetch("/api/v1/auth/me", { credentials: "include" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: CurrentUser | null) => {
        if (!ignore) setUser(data);
      })
      .catch(() => {
        if (!ignore) setUser(null);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return user;
}