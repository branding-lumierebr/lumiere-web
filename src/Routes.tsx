import { Routes, Route, Navigate } from "react-router";
import Home from "./view/pages/Home";
import Error from "./view/pages/Error";

export const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />

      <Route path="/home" element={<Home />} />
      <Route path="*" element={<Error />} />
    </Routes>
  );
};
