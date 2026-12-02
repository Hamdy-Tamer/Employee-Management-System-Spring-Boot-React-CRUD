import { formatSalary, toLabel } from "../utils/format.js";

function Row({ icon, label, children }) {
  return (
    <li className="list-group-item d-flex align-items-center">
      <i className={`fa-solid ${icon} text-primary fa-fw me-3`} />
      <span className="text-muted me-auto">{label}</span>
      <span className="fw-semibold">{children}</span>
    </li>
  );
}

export default function EmployeeViewModal({ employee, onClose }) {
  if (!employee) return null;

  return (
    <>
      <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                <i className="fa-solid fa-id-card me-2 text-primary" />
                {employee.firstName} {employee.lastName}
              </h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <ul className="list-group list-group-flush">
              <Row icon="fa-hashtag" label="ID">{employee.id}</Row>
              <Row icon="fa-envelope" label="Email">{employee.email}</Row>
              <Row icon={employee.gender === "MALE" ? "fa-mars" : "fa-venus"} label="Gender">
                {toLabel(employee.gender)}
              </Row>
              <Row icon="fa-briefcase" label="Role">{toLabel(employee.role)}</Row>
              <Row icon="fa-building" label="Department">{toLabel(employee.department)}</Row>
              <Row icon="fa-money-bill-wave" label="Salary">{formatSalary(employee.salary)}</Row>
            </ul>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onClose}>
                <i className="fa-solid fa-xmark me-1" /> Close
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}