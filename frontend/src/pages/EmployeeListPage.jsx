import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import {
  deleteAllEmployees,
  deleteEmployee,
  getEmployees,
  getErrorMessage,
} from "../api/employeeApi.js";
import ConfirmModal from "../components/ConfirmModal.jsx";
import EmployeeViewModal from "../components/EmployeeViewModal.jsx";
import { formatSalary, toLabel } from "../utils/format.js";

export default function EmployeeListPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setEmployees(await getEmployees());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDeleteOne = async () => {
    setBusy(true);
    try {
      await deleteEmployee(toDelete.id);
      toast.success(`${toDelete.firstName} ${toDelete.lastName} deleted successfully`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setToDelete(null);
      setBusy(false);
    }
  };

  const handleDeleteAll = async () => {
    setBusy(true);
    try {
      await deleteAllEmployees();
      toast.success("All employees deleted successfully");
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setConfirmAll(false);
      setBusy(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1 className="h2 mb-0">
          <i className="fa-solid fa-users text-primary me-2" />
          Employees
        </h1>
        <div className="d-flex gap-2">
          <Link to="/employees/new" className="btn btn-primary">
            <i className="fa-solid fa-user-plus me-1" /> Add employee
          </Link>
          <button
            className="btn btn-outline-danger"
            onClick={() => setConfirmAll(true)}
            disabled={employees.length === 0}
          >
            <i className="fa-solid fa-trash-can me-1" /> Delete all
          </button>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th><i className="fa-solid fa-hashtag me-1" /> ID</th>
                <th><i className="fa-solid fa-user me-1" /> Name</th>
                <th><i className="fa-solid fa-envelope me-1" /> Email</th>
                <th><i className="fa-solid fa-venus-mars me-1" /> Gender</th>
                <th><i className="fa-solid fa-briefcase me-1" /> Role</th>
                <th><i className="fa-solid fa-building me-1" /> Department</th>
                <th className="text-end"><i className="fa-solid fa-money-bill-wave me-1" /> Salary</th>
                <th className="text-center"><i className="fa-solid fa-gear me-1" /> Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="8" className="text-center py-5">
                    <span className="spinner-border spinner-border-sm me-2" />
                    Loading employees...
                  </td>
                </tr>
              )}

              {!loading && employees.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center text-muted py-5">
                    <i className="fa-regular fa-folder-open fa-2x d-block mb-2" />
                    No employees yet. Use "Add employee" to create the first one.
                  </td>
                </tr>
              )}

              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>{emp.id}</td>
                  <td className="fw-semibold">{emp.firstName} {emp.lastName}</td>
                  <td>{emp.email}</td>
                  <td>
                    <i className={`fa-solid ${emp.gender === "MALE" ? "fa-mars text-primary" : "fa-venus text-danger"} me-1`} />
                    {toLabel(emp.gender)}
                  </td>
                  <td>{toLabel(emp.role)}</td>
                  <td>{toLabel(emp.department)}</td>
                  <td className="text-end">{formatSalary(emp.salary)}</td>
                  <td className="text-center text-nowrap">
                    <button
                      className="btn btn-sm btn-outline-info me-1"
                      title="View"
                      onClick={() => setViewing(emp)}
                    >
                      <i className="fa-solid fa-eye" />
                    </button>
                    <Link
                      to={`/employees/${emp.id}/edit`}
                      className="btn btn-sm btn-outline-primary me-1"
                      title="Edit"
                    >
                      <i className="fa-solid fa-pen-to-square" />
                    </Link>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      title="Delete"
                      onClick={() => setToDelete(emp)}
                    >
                      <i className="fa-solid fa-trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <EmployeeViewModal employee={viewing} onClose={() => setViewing(null)} />

      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete employee"
        message={
          toDelete && (
            <>Delete <strong>{toDelete.firstName} {toDelete.lastName}</strong>? This can't be undone.</>
          )
        }
        loading={busy}
        onConfirm={handleDeleteOne}
        onCancel={() => setToDelete(null)}
      />

      <ConfirmModal
        show={confirmAll}
        title="Delete all employees"
        message={<>This permanently deletes all <strong>{employees.length}</strong> employees. This can't be undone.</>}
        confirmText="Delete all"
        loading={busy}
        onConfirm={handleDeleteAll}
        onCancel={() => setConfirmAll(false)}
      />
    </div>
  );
}