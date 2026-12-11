import React, { useEffect, useState } from "react";

const LOCAL_API_URL = "http://127.0.0.1:8787/api/casmec";
const HOSTED_API_URL = "https://casmec-demo-api.onrender.com/api/casmec";
const API_URL = import.meta.env.VITE_CASMEC_API_URL
  || (import.meta.env.DEV ? LOCAL_API_URL : HOSTED_API_URL);
const DEMO_ACCOUNTS = [
  { role: "Admin / Front Desk", username: "demo_frontdesk", password: "FrontDeskDemo!26" },
  { role: "Doctor", username: "demo_doctor", password: "DoctorDemo!26" },
  { role: "Patient", username: "demo_patient", password: "PatientDemo!26" },
];

function formatStatus(status) {
  return status.toLowerCase().replaceAll("_", " ");
}

function PortalDialog({ dialogRef, onClose }) {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [session, setSession] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/status`)
      .then((response) => {
        if (!response.ok) throw new Error("CASMEC API is unavailable.");
        return response.json();
      })
      .then((data) => setApiOnline(data.database === "connected"))
      .catch(() => setApiOnline(false));
  }, []);

  const signIn = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign-in failed.");

      const dashboardResponse = await fetch(`${API_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      const dashboardData = await dashboardResponse.json();
      if (!dashboardResponse.ok) throw new Error(dashboardData.error || "Could not load CASMEC data.");

      setSession(data);
      setDashboard(dashboardData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    if (session?.token) {
      fetch(`${API_URL}/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session.token}` },
      }).catch(() => {});
    }
    setSession(null);
    setDashboard(null);
    setCredentials({ username: "", password: "" });
  };

  return (
    <dialog
      className="casmec-dialog"
      ref={dialogRef}
      aria-labelledby="casmec-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
      }}
    >
      <div className="casmec-shell">
        <header className="casmec-header">
          <div className="casmec-brand">
            <span className="casmec-mark">C</span>
            <span>
              <strong>CASMEC</strong>
              <small>HOSPITAL MANAGEMENT RECORD SYSTEM</small>
            </span>
          </div>
          <div className="casmec-header-actions">
            <span className={`casmec-api-status${apiOnline ? " is-online" : ""}`}>
              <i />
              {apiOnline === null ? "CHECKING DATABASE" : apiOnline ? "DATABASE CONNECTED" : "API OFFLINE"}
            </span>
            {session && (
              <button type="button" onClick={signOut}>Sign out</button>
            )}
            <button className="casmec-close" type="button" onClick={() => dialogRef.current.close()} aria-label="Close CASMEC">
              ×
            </button>
          </div>
        </header>

        {!session ? (
          <div className="casmec-login-layout">
            <section className="casmec-welcome">
              <span className="casmec-overline">LIVE DATABASE PREVIEW</span>
              <h2 id="casmec-dialog-title">A secure view of<br />clinic operations.</h2>
              <p>
                Sign in with a role-specific account to explore the hosted CASMEC demo database.
              </p>
              <div className="casmec-feature-line">
                <span>ROLE-BASED ACCESS</span>
                <span>MYSQL-COMPATIBLE</span>
                <span>LIVE RECORDS</span>
              </div>
            </section>

            <section className="casmec-login-card">
              <span className="casmec-overline">WELCOME BACK</span>
              <h3>Sign in to CASMEC</h3>
              <p>Choose a public demo account. These accounts use fictional sample data only.</p>
              <div className="casmec-demo-grid">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.username}
                    type="button"
                    onClick={() => setCredentials({ username: account.username, password: account.password })}
                  >
                    <span>{account.role}</span>
                    <strong>{account.username}</strong>
                    <small>Password: {account.password}</small>
                  </button>
                ))}
              </div>

              <form onSubmit={signIn}>
                <label>
                  Username
                  <input
                    value={credentials.username}
                    onChange={(event) => setCredentials((current) => ({ ...current, username: event.target.value }))}
                    autoComplete="username"
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={credentials.password}
                    onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))}
                    autoComplete="current-password"
                    required
                  />
                </label>
                {error && <p className="casmec-error">{error}</p>}
                <button className="casmec-primary" type="submit" disabled={loading || apiOnline === false}>
                  {loading ? "Connecting…" : "Open my dashboard"} <span>↗</span>
                </button>
              </form>
            </section>
          </div>
        ) : (
          <CasmecDashboard user={session.user} dashboard={dashboard} onSignOut={signOut} />
        )}
      </div>
    </dialog>
  );
}

function CasmecDashboard({ user, dashboard, onSignOut }) {
  const roleLabel = {
    ADMIN_FRONTDESK: "Admin / Front Desk",
    DOCTOR: "Doctor",
    PATIENT: "Patient",
  }[user.role];
  const sections = {
    ADMIN_FRONTDESK: [
      { id: "overview", label: "Overview" },
      { id: "appointments", label: "Appointments" },
      { id: "patients", label: "Patient registry" },
      { id: "doctors", label: "Doctors" },
    ],
    DOCTOR: [
      { id: "overview", label: "Overview" },
      { id: "appointments", label: "Appointments" },
    ],
    PATIENT: [
      { id: "overview", label: "Overview" },
      { id: "appointments", label: "Appointments" },
      { id: "records", label: "My records" },
    ],
  }[user.role];
  const [activeSection, setActiveSection] = useState("overview");

  const renderSection = () => {
    if (user.role === "ADMIN_FRONTDESK") {
      if (activeSection === "appointments") {
        return <AppointmentsView appointments={dashboard.appointments} />;
      }
      if (activeSection === "patients") {
        return <PatientRegistryView patients={dashboard.patients} />;
      }
      if (activeSection === "doctors") {
        return <DoctorsView doctors={dashboard.doctors} />;
      }
      return <AdminView dashboard={dashboard} />;
    }

    if (user.role === "DOCTOR") {
      return activeSection === "appointments"
        ? <AppointmentsView appointments={dashboard.appointments} />
        : <DoctorOverview appointments={dashboard.appointments} />;
    }

    if (activeSection === "appointments") {
      return <AppointmentsView appointments={dashboard.appointments} />;
    }
    if (activeSection === "records") {
      return <PatientRecordsView records={dashboard.records} />;
    }
    return <PatientView dashboard={dashboard} />;
  };

  return (
    <div className="casmec-dashboard">
      <aside className="casmec-sidebar">
        <span className="casmec-role">{roleLabel.toUpperCase()}</span>
        <nav aria-label={`${roleLabel} dashboard`}>
          {sections.map((section) => (
            <button
              key={section.id}
              className={activeSection === section.id ? "is-active" : ""}
              type="button"
              aria-current={activeSection === section.id ? "page" : undefined}
              onClick={() => setActiveSection(section.id)}
            >
              {section.label}
            </button>
          ))}
        </nav>
        <p>Role-based access<br />MySQL-backed records</p>
      </aside>

      <main className="casmec-main">
        <div className="casmec-dashboard-heading">
          <div>
            <span className="casmec-overline">LIVE {roleLabel.toUpperCase()} VIEW</span>
            <h2>Welcome back, {user.displayName}</h2>
            <p>Values below are read directly from the CASMEC demo database.</p>
          </div>
          <button type="button" onClick={onSignOut}>Sign out</button>
        </div>

        {renderSection()}
      </main>
    </div>
  );
}

function DoctorOverview({ appointments }) {
  const requestedCount = appointments.filter((appointment) => appointment.status === "REQUESTED").length;
  const confirmedCount = appointments.filter((appointment) => appointment.status === "CONFIRMED").length;

  return (
    <>
      <div className="casmec-metrics">
        <Metric label="Appointments" value={appointments.length} note="Assigned to you" />
        <Metric label="Requested" value={requestedCount} note="Awaiting review" />
        <Metric label="Confirmed" value={confirmedCount} note="Scheduled visits" />
      </div>
      <AppointmentsView appointments={appointments} />
    </>
  );
}

function AdminView({ dashboard }) {
  const summary = dashboard.summary;
  return (
    <>
      <div className="casmec-metrics">
        <Metric label="Registered patients" value={summary.patientCount} note="Active patient accounts" />
        <Metric label="Doctor accounts" value={summary.doctorCount} note="Active doctor profiles" />
        <Metric label="Requested" value={summary.requestedCount} note="Need front-desk review" />
        <Metric label="Today" value={summary.todayCount} note="Confirmed or checked in" />
      </div>
      <AppointmentsView appointments={dashboard.appointments} />
      <div className="casmec-data-grid">
        <PatientRegistryView patients={dashboard.patients} />
        <DoctorsView doctors={dashboard.doctors} />
      </div>
    </>
  );
}

function PatientRegistryView({ patients }) {
  return (
    <DataTable
      title="Patient registry"
      columns={["Patient", "Username", "Date of birth", "Phone"]}
      rows={patients.map((patient) => [
        patient.fullName,
        patient.username,
        patient.dateOfBirth || "Not set",
        patient.phone || "Not set",
      ])}
    />
  );
}

function DoctorsView({ doctors }) {
  return (
    <DataTable
      title="Doctor accounts"
      columns={["Doctor", "Specialization"]}
      rows={doctors.map((doctor) => [doctor.displayName, doctor.specialization])}
    />
  );
}

function PatientView({ dashboard }) {
  return (
    <>
      <AppointmentsView appointments={dashboard.appointments} />
      <PatientRecordsView records={dashboard.records} />
    </>
  );
}

function PatientRecordsView({ records }) {
  return (
    <section className="casmec-table-card">
      <div className="casmec-table-heading">
        <div>
          <span>MY MEDICAL RECORDS</span>
          <h3>Visit history</h3>
        </div>
        <small>{records.length} RECORDS</small>
      </div>
      <div className="casmec-record-list">
        {records.length === 0 ? (
          <p className="casmec-empty">No medical records have been added yet.</p>
        ) : records.map((record) => (
          <article key={record.id}>
            <div>
              <span>{record.visitDate}</span>
              <h4>{record.diagnosis}</h4>
              <p>{record.doctorName} · {record.specialization}</p>
            </div>
            <p><strong>Findings</strong>{record.findings}</p>
            <p><strong>Notes</strong>{record.notes || "No additional notes."}</p>
            {record.followUps && <p><strong>Follow-up</strong>{record.followUps}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

function AppointmentsView({ appointments }) {
  return (
    <DataTable
      title="Appointments"
      columns={["Patient", "Doctor", "Schedule", "Reason", "Status"]}
      rows={appointments.map((appointment) => [
        appointment.patientName,
        appointment.doctorName,
        appointment.scheduledAt,
        appointment.reason,
        appointment.status,
      ])}
      statusColumn={4}
    />
  );
}

function Metric({ label, value, note }) {
  return (
    <article className="casmec-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function DataTable({ title, columns, rows, statusColumn }) {
  return (
    <section className="casmec-table-card">
      <div className="casmec-table-heading">
        <div>
          <span>DATABASE VIEW</span>
          <h3>{title}</h3>
        </div>
        <small>{rows.length} ITEMS</small>
      </div>
      <div className="casmec-table-scroll">
        <table>
          <thead>
            <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={columns.length}>No records to show.</td></tr>
            ) : rows.map((row, rowIndex) => (
              <tr key={`${title}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`${rowIndex}-${cellIndex}`}>
                    {statusColumn === cellIndex ? (
                      <span className={`casmec-status status-${String(cell).toLowerCase()}`}>{formatStatus(cell)}</span>
                    ) : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function CasmecPortal({ dialogRef, onClose }) {
  return <PortalDialog dialogRef={dialogRef} onClose={onClose} />;
}
