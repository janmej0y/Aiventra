import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { authApi } from "../../api/endpoints/auth";
import { tokenStorage } from "../../api/client";
import { useAppDispatch } from "../../app/hooks";
import { logout, setUser } from "./authSlice";

export function useCurrentUser() {
  const dispatch = useAppDispatch();
  const hasToken = Boolean(tokenStorage.getAccess());

  const query = useQuery({
    queryKey: ["auth", "me"],
    queryFn: authApi.me,
    enabled: hasToken,
    retry: false,
  });

  useEffect(() => {
    if (query.data) {
      dispatch(setUser(query.data));
    } else if (query.isError) {
      dispatch(logout());
    }
  }, [query.data, query.isError, dispatch]);

  return { ...query, hasToken };
}
