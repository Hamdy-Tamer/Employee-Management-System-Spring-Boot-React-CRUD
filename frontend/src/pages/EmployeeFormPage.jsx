import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  createEmployee,
  getEmployee,
  getErrorMessage,
  getOptions,
  updateEmployee,
} from "../api/employeeApi.js";
import { toLabel } from "../utils/format.js";

const EMPTY = {
  firstName: "",
  lastName: "",
  email: "",
  gender: "",
  role: "",
  department: "",
  salary: "",
};

const NAME_RE = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mirrors the validation rules of the Employee entity
function validate(v) {
  const errors = {};

  const checkName = (key, label) => {
    const t = v[key].trim();
    if (!t) errors[key] = `${label} is required`;
    else if (t.length < 2 || t.length > 50) errors[key] = `${label} must be between 2 and 50 characters`;
    else if (!NAME_RE.test(t)) errors[key] = `${label} may contain only letters, spaces, hyphens, and apostrophes`;
  };
  checkName("firstName", "First name");
  checkName("lastName", "Last name");

  const email = v.email.trim();
  if (!email) errors.email = "Email is required";
  else if (!EMAIL_RE.test(email)) errors.email = "Please provide a valid email address";
  else if (email.length > 100) errors.email = "Email must be at most 100 characters";

  if (!v.gender) errors.gender = "Gender is required";
  if (!v.role) errors.role = "Role is required";
  if (!v.department) errors.department = "Department is required";

  const salary = Number(v.salary);
  if (v.salary === "") errors.salary = "Salary is required";
  else if (Number.isNaN(salary) || salary < 0.01) errors.salary = "Salary must be at least 0.01";
  else if (salary > 10000000) errors.salary = "Salary cannot exceed 10,000,000";

  return errors;
}

function Field({ label, icon, error, children }) {
  return (
    <div className="mb-3">
      <label className="form-label fw-semibold">{label}</label>
      <div className="input-group">
        <span className={`input-group-text ${error ? "border-danger text-danger" : ""}`}>
          <i className={`fa-solid ${icon} fa-fw`} />
        </span>
        {children}
      </div>
      {error && (
        <div className="text-danger small mt-1">
          <i className="fa-solid fa-circle-exclamation me-1" />
          {error}
        </div>
      )}
    </div>
  );
}

export default function EmployeeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [options, setOptions] = useState({ genders: [], roles: [], departments: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [opts, emp] = await Promise.all([getOptions(), isEdit ? getEmployee(id) : null]);
        setOptions(opts);
        if (emp) {
          setValues({
            firstName: emp.firstName,
            lastName: emp.lastName,
            email: emp.email,
            gender: emp.gender,
            role: emp.role,
            department: emp.department,
            salary: String(emp.salary),
          });
        }
        setLoading(false);
      } catch (err) {
        toast.error(getErrorMessage(err));
        navigate("/");
      }
    })();
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined })); // clear the error as soon as the user edits
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    const payload = {
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      salary: Number(values.salary),
    };

    setSaving(true);
    try {
      if (isEdit) await updateEmployee(id, payload);
      else await createEmployee(payload);
      toast.success(isEdit ? "Employee updated successfully" : "Employee added successfully");
      navigate("/");
    } catch (err) {
      const fieldErrors = err.response?.data?.fieldErrors;
      if (fieldErrors) setErrors(fieldErrors); // e.g. "email already in use" from the backend
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (key) => `form-control ${errors[key] ? "border-danger" : ""}`;
  const selectClass = (key) => `form-select ${errors[key] ? "border-danger" : ""}`;

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <h1 className="h2 mb-4">
            <i className={`fa-solid ${isEdit ? "fa-user-pen" : "fa-user-plus"} text-primary me-2`} />
            {isEdit ? "Edit employee" : "Add employee"}
          </h1>

          <div className="card shadow-sm">
            <div className="card-body p-4">
              {loading ? (
                <div className="text-center py-5">
                  <span className="spinner-border spinner-border-sm me-2" />
                  Loading...
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="row">
                    <div className="col-md-6">
                      <Field label="First name" icon="fa-user" error={errors.firstName}>
                        <input name="firstName" value={values.firstName} onChange={handleChange}
                               className={inputClass("firstName")} placeholder="John" />
                      </Field>
                    </div>
                    <div className="col-md-6">
                      <Field label="Last name" icon="fa-user" error={errors.lastName}>
                        <input name="lastName" value={values.lastName} onChange={handleChange}
                               className={inputClass("lastName")} placeholder="Smith" />
                      </Field>
                    </div>
                  </div>

                  <Field label="Email" icon="fa-envelope" error={errors.email}>
                    <input type="email" name="email" value={values.email} onChange={handleChange}
                           className={inputClass("email")} placeholder="john.smith@company.com" />
                  </Field>

                  <div className="row">
                    <div className="col-md-6">
                      <Field label="Gender" icon="fa-venus-mars" error={errors.gender}>
                        <select name="gender" value={values.gender} onChange={handleChange}
                                className={selectClass("gender")}>
                          <option value="">Select gender</option>
                          {options.genders.map((g) => (
                            <option key={g} value={g}>{toLabel(g)}</option>
                          ))}
                        </select>
                      </Field>
                    </div>
                    <div className="col-md-6">
                      <Field label="Salary" icon="fa-money-bill-wave" error={errors.salary}>
                        <input type="number" step="0.01" name="salary" value={values.salary}
                               onChange={handleChange} className={inputClass("salary")}
                               placeholder="55000" />
                      </Field>
                    </div>
                  </div>

                  <Field label="Role" icon="fa-briefcase" error={errors.role}>
                    <select name="role" value={values.role} onChange={handleChange}
                            className={selectClass("role")}>
                      <option value="">Select role</option>
                      {options.roles.map((r) => (
                        <option key={r} value={r}>{toLabel(r)}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Department" icon="fa-building" error={errors.department}>
                    <select name="department" value={values.department} onChange={handleChange}
                            className={selectClass("department")}>
                      <option value="">Select department</option>
                      {options.departments.map((d) => (
                        <option key={d} value={d}>{toLabel(d)}</option>
                      ))}
                    </select>
                  </Field>

                  <div className="d-flex justify-content-end gap-2 mt-4">
                    <Link to="/" className="btn btn-secondary">
                      <i className="fa-solid fa-xmark me-1" /> Cancel
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? (
                        <span className="spinner-border spinner-border-sm me-1" />
                      ) : (
                        <i className="fa-solid fa-floppy-disk me-1" />
                      )}
                      {isEdit ? "Save changes" : "Add employee"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}