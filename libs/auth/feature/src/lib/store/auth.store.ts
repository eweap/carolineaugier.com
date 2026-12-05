import { defineStore } from "pinia";

import { useAuthSession } from "@carolineaugier/auth-data-access";

export const useAuthStore = defineStore("auth", () => {
  const {
    session,
    expiredNotice,
    isAuthenticated,
    startLogin,
    finishLogin,
    ensureValidSession,
    request,
    logout,
  } = useAuthSession();

  return {
    session,
    expiredNotice,
    isAuthenticated,
    startLogin,
    finishLogin,
    ensureValidSession,
    request,
    logout,
  };
});
