import { IUser } from "@/interface";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from "js-cookie";

export interface IUserStore {
  user: IUser | null;
  setUser: (payload: IUser | null) => void;
  clearUser: () => void;
}

export const useUserStore = create<IUserStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (payload) => {
        if (payload) {
          set({ user: payload });

          // simpan juga ke cookies (untuk middleware SSR)
          if ((payload as any).token) {
            Cookies.set("jwt_token", (payload as any).token, { expires: 7 });
          }
          Cookies.set("user_role", payload.role, { expires: 7 });
        } else {
          // kalau null → reset semua
          Cookies.remove("jwt_token");
          Cookies.remove("user_role");
          set({ user: null });
        }
      },
      clearUser: () => {
        Cookies.remove("jwt_token");
        Cookies.remove("user_role");
        set({ user: null });
      },
    }),
    {
      name: "user-storage",
    }
  )
);
