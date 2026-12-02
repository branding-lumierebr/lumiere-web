import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Router } from "./Routes";
import ScrollManager from "./view/components/ScrollManager";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollManager />
      <Router />
    </BrowserRouter>
  </StrictMode>,
);
