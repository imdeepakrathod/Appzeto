import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./components/Layout";
import { TicketCreatePage } from "./pages/TicketCreatePage";
import { TicketDetailsPage } from "./pages/TicketDetailsPage";
import { TicketListPage } from "./pages/TicketListPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <TicketListPage /> },
      { path: "tickets/new", element: <TicketCreatePage /> },
      { path: "tickets/:id", element: <TicketDetailsPage /> }
    ]
  }
]);
