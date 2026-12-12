
import { createBrowserRouter } from "react-router";
import StaffApplication from "../App";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      Component: StaffApplication,
    },
  ],
  {
    basename: import.meta.env.VITE_PORTAL_BASE || "/staff",
  },
);
