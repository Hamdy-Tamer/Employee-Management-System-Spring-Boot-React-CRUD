import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8080/api",
});

export const getEmployees = () => api.get("/employees").then((r) => r.data);
export const getEmployee = (id) => api.get(`/employees/${id}`).then((r) => r.data);
export const getOptions = () => api.get("/employees/options").then((r) => r.data);
export const createEmployee = (data) => api.post("/employees", data).then((r) => r.data);
export const updateEmployee = (id, data) => api.put(`/employees/${id}`, data).then((r) => r.data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);
export const deleteAllEmployees = () => api.delete("/employees");

// Turns any axios error into a message that is safe to show in a toast
export const getErrorMessage = (err) =>
  err.response?.data?.message ?? "Cannot reach the server. Is the backend running?";