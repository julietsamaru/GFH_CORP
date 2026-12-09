import { createBrowserRouter } from "react-router";
import StaffApplication from "../App";
import { AccountPage, CartPage, CheckoutPage, ForgotPage, HomePage, LoginPage, NotFoundPage, OrderHistoryPage, OrderSuccessPage, ProductPage, ReceiptPage, RegisterPage } from "../shop/pages";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: StaffApplication,
    children: [
      { index: true, Component: HomePage },
      { path: "product/:productId", Component: ProductPage },
      { path: "cart", Component: CartPage },
      { path: "checkout", Component: CheckoutPage },
      { path: "order/:orderNumber", Component: OrderSuccessPage },
      { path: "receipt/:orderNumber", Component: ReceiptPage },
      { path: "orders", Component: OrderHistoryPage },
      { path: "account", Component: AccountPage },
      { path: "login", Component: LoginPage },
      { path: "register", Component: RegisterPage },
      { path: "forgot-password", Component: ForgotPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
