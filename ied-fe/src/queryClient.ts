import { ClerkOfflineError } from "@clerk/react/errors";
import { MutationCache, QueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useMessageStore } from "./store/message.store";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: { successMessage?: string };
  }
}

export const getErrorMessage = (error: Error): string => {
  // Offline, Clerk fails to give a token before axios sends anything.
  if (
    ClerkOfflineError.is(error) ||
    (axios.isAxiosError(error) && !error.response)
  ) {
    return "Server nije dostupan. Proverite internet vezu i pokušajte ponovo.";
  }
  // Below 500 the BE writes the message for the user.
  if (
    axios.isAxiosError(error) &&
    error.response &&
    error.response.status < 500 &&
    error.response.data?.message
  ) {
    return error.response.data.message;
  }
  return "Došlo je do greške. Pokušajte ponovo.";
};

export const queryClient = new QueryClient({
  // Every mutation reports its result here, so components don't have to.
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _onMutateResult, mutation) =>
      useMessageStore
        .getState()
        .showMessage(
          "success",
          mutation.meta?.successMessage ?? "Uspešno sačuvano.",
        ),
    onError: (error) => {
      // Failed requests are already logged in api/interceptors/auth.ts.
      if (!axios.isAxiosError(error)) console.error(error);
      useMessageStore.getState().showMessage("error", getErrorMessage(error));
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: false,
    },
    // Without it a save made offline waits silently instead of failing.
    mutations: { networkMode: "always" },
  },
});
