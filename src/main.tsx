import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { Router } from "./Routes";
import ScrollManager from "./view/components/ScrollManager";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollManager />
          <Router />
        </BrowserRouter>
      </LazyMotion>
    </MotionConfig>
  </StrictMode>,
);
