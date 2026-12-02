import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import EmployeeListPage from "./pages/EmployeeListPage.jsx";
import EmployeeFormPage from "./pages/EmployeeFormPage.jsx";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<EmployeeListPage />} />
        <Route path="/employees/new" element={<EmployeeFormPage />} />
        <Route path="/employees/:id/edit" element={<EmployeeFormPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </>
  );
}