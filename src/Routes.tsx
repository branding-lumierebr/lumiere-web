import { Routes, Route, Navigate } from "react-router";
import Home from "./view/pages/Home";
import Error from "./view/pages/Error";

export const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Error />} />
    </Routes>
  );
};
