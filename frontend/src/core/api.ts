import * as React from "react";
import { ProfileProps } from "../types/ProfileProps";
import axios, { AxiosProgressEvent, AxiosHeaders, AxiosResponse } from "axios";

// #region TypeScript Definitions

type Type = "CreateProfile" | "OptOut";

type State<T extends Type> = {
  loading: boolean;
  errors: {
    [key in keyof Input<T> | "_"]?: string[];
  };
};

type Input<T extends Type> = T extends "CreateProfile"
  ? ProfileProps
  : T extends "OptOut"
  ? { phoneNumber: string }
  : null;

type FunctionResponseTypes<T extends Type> = any;

export type Mutation<T extends Type> = State<T> & {
  commit: (input: Input<T>) => Promise<FunctionResponseTypes<T>>;
  setState: React.Dispatch<React.SetStateAction<State<T>>>;
};

// #endregion

console.log("apiBaseUrl: ", process.env.REACT_APP_PUBLIC_API_URL);
console.log("react app stage: ", process.env.REACT_APP_STAGE);

const apiBaseUrl =
  process.env.REACT_APP_STAGE === "dev"
    ? "http://localhost:8080"
    : process.env.REACT_APP_PUBLIC_API_URL;

export function useMutation<T extends Type>(type: T): Mutation<T> {
  const [state, setState] = React.useState<State<T>>({
    loading: false,
    errors: {},
  });

  const commit = React.useCallback(
    async (input: Input<T>): Promise<FunctionResponseTypes<T>> => {
      try {
        setState((prev: State<T>) => ({ ...prev, loading: true, errors: {} }));

        const headers = new Headers({ [`Content-Type`]: `application/json` });
        let res: Response;

        console.log("sending request");

        switch (type) {
          case "CreateProfile": {
            res = await fetch(`${apiBaseUrl}/api/users`, {
              method: "POST",
              headers,
              body: JSON.stringify({ ...input }),
            });
            break;
          }
          case "OptOut": {
            res = await fetch(`${apiBaseUrl}/api/users/optout`, {
              method: "POST",
              headers,
              body: JSON.stringify({ ...input }),
            });
            break;
          }
          default:
            throw new TypeError();
        }

        if (res.ok) {
          const data =
            res.status === 204
              ? undefined
              : res.headers.get("content-type")?.includes("application/json")
              ? await res.json()
              : await res.text();
          setState((prev: State<T>) => ({
            ...prev,
            loading: false,
            errors: {},
          }));
          return data;
        } else {
          if (res.status === 401 || res.status === 403) {
            // TODO: Show sign in dialog
            // auth.signIn(...).then(...)
            console.log(res.status, res.statusText);
          }

          const errorRes = await res.json();
          const err = new Error(errorRes.message ?? "Something went wrong.");
          Object.defineProperty(err, "errors", { value: errorRes.errors });
          throw err;
        }
      } catch (err) {
        const message = (err as Error)?.message ?? "Something went wrong.";
        setState((prev: State<T>) => ({
          ...prev,
          loading: false,
          errors: (err as { errors: Record<string, string[]> })?.errors ?? {
            _: [message],
          },
        }));
        throw err;
      }
    },
    [type]
  );

  return React.useMemo(() => ({ ...state, commit, setState }), [state, commit]);
}
