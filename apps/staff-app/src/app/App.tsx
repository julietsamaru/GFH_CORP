import { RouterProvider } from "react-router";
import { router } from "./routes";
import "../shop/styles.css";

export default function App() {
  return <RouterProvider router={router} />;
}
