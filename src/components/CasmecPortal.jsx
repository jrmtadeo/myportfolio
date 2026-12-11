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

  const loadDashboard = async (token) => {
    const response = await fetch(`${API_URL}/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load CASMEC data.");
    setDashboard(data);
    return data;
  };

  const submitDashboardAction = async (path, values) => {
    if (!session?.token) throw new Error("Sign in again before making changes.");
    const response = await fetch(`${API_URL}/${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not save your changes.");
    await loadDashboard(session.token);
  };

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

      if (!data.user.mustChangePassword) {
        await loadDashboard(data.token);
      }
      setSession(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const changeTemporaryPassword = async (newPassword) => {
    const response = await fetch(`${API_URL}/change-password`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ newPassword }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not change the temporary password.");
    await loadDashboard(session.token);
    setSession((current) => ({
      ...current,
      user: { ...current.user, mustChangePassword: false },
    }));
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
        ) : session.user.mustChangePassword ? (
          <ChangeTemporaryPassword onSubmit={changeTemporaryPassword} />
        ) : dashboard ? (
          <CasmecDashboard
            user={session.user}
            dashboard={dashboard}
            onSignOut={signOut}
            onAction={submitDashboardAction}
          />
        ) : (
          <p className="casmec-loading">Loading your CASMEC dashboard…</p>
        )}
      </div>
    </dialog>
  );
}

function CasmecDashboard({ user, dashboard, onSignOut, onAction }) {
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
      { id: "register-patient", label: "Register patient" },
      { id: "add-doctor", label: "Add doctor" },
    ],
    DOCTOR: [
      { id: "overview", label: "Overview" },
      { id: "appointments", label: "Appointments" },
      { id: "patients", label: "My patients" },
      { id: "records", label: "Visit history" },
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
      if (activeSection === "register-patient") {
        return <RegisterPatientForm doctors={dashboard.doctors} onSubmit={onAction} />;
      }
      if (activeSection === "add-doctor") {
        return <AddDoctorForm onSubmit={onAction} />;
      }
      return <AdminView dashboard={dashboard} />;
    }

    if (user.role === "DOCTOR") {
      if (activeSection === "appointments") {
        return <DoctorAppointmentsView appointments={dashboard.appointments} onSubmit={onAction} />;
      }
      if (activeSection === "patients") {
        return <DoctorPatientsView patients={dashboard.patients} />;
      }
      if (activeSection === "records") {
        return <PatientRecordsView records={dashboard.records} title="VISIT HISTORY" />;
      }
      return <DoctorOverview appointments={dashboard.appointments} />;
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

function ChangeTemporaryPassword({ onSubmit }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (newPassword !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSubmit(newPassword);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="casmec-login-card casmec-password-card">
      <span className="casmec-overline">ACCOUNT SETUP</span>
      <h3>Set a new password</h3>
      <p>Your front desk issued a temporary password. Create a new one to continue.</p>
      <form onSubmit={handleSubmit}>
        <label>
          New password
          <input
            type="password"
            autoComplete="new-password"
            minLength={12}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            autoComplete="new-password"
            minLength={12}
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            required
          />
        </label>
        {error && <p className="casmec-error">{error}</p>}
        <button className="casmec-primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Change password"}
        </button>
      </form>
    </section>
  );
}

function RegisterPatientForm({ doctors, onSubmit }) {
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    password: "",
    dateOfBirth: "",
    phone: "",
    doctorId: "",
    scheduledAt: "",
    reason: "",
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
    setSaved(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await onSubmit("patients", form);
      setForm({
        fullName: "",
        username: "",
        password: "",
        dateOfBirth: "",
        phone: "",
        doctorId: "",
        scheduledAt: "",
        reason: "",
      });
      setSaved(true);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="casmec-form-card">
      <div className="casmec-table-heading">
        <div>
          <span>ADMIN / FRONT DESK</span>
          <h3>Register patient and schedule first appointment</h3>
        </div>
      </div>
      <p className="casmec-demo-notice">
        This is a shared portfolio demo. Use fictional patient details only.
      </p>
      <form className="casmec-workflow-form" onSubmit={handleSubmit}>
        <label>
          Patient full name
          <input name="fullName" value={form.fullName} onChange={updateField} maxLength={160} required />
        </label>
        <label>
          Username
          <input name="username" value={form.username} onChange={updateField} maxLength={100} required />
        </label>
        <label>
          Temporary password
          <input name="password" type="password" value={form.password} onChange={updateField} minLength={12} required />
        </label>
        <label>
          Date of birth
          <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={updateField} />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" value={form.phone} onChange={updateField} maxLength={40} />
        </label>
        <label>
          Assigned doctor
          <select name="doctorId" value={form.doctorId} onChange={updateField} required>
            <option value="">Select a doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.displayName} · {doctor.specialization}
              </option>
            ))}
          </select>
        </label>
        <label>
          First appointment
          <input name="scheduledAt" type="datetime-local" value={form.scheduledAt} onChange={updateField} required />
        </label>
        <label className="casmec-form-wide">
          Appointment reason
          <textarea name="reason" value={form.reason} onChange={updateField} maxLength={600} rows={3} required />
        </label>
        {error && <p className="casmec-error casmec-form-wide">{error}</p>}
        {saved && <p className="casmec-success casmec-form-wide">Patient and confirmed first appointment created.</p>}
        <button className="casmec-primary casmec-form-wide" type="submit" disabled={saving || doctors.length === 0}>
          {saving ? "Saving…" : "Register patient and schedule"}
        </button>
        {doctors.length === 0 && <p className="casmec-error casmec-form-wide">Add an active doctor before registering a patient.</p>}
      </form>
    </section>
  );
}

function AddDoctorForm({ onSubmit }) {
  const [form, setForm] = useState({ fullName: "", username: "", password: "", specialization: "" });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
    setSaved(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await onSubmit("doctors", form);
      setForm({ fullName: "", username: "", password: "", specialization: "" });
      setSaved(true);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="casmec-form-card">
      <div className="casmec-table-heading">
        <div>
          <span>ADMIN / FRONT DESK</span>
          <h3>Add doctor account</h3>
        </div>
      </div>
      <p className="casmec-demo-notice">Use fictional demo details. The doctor will be asked to change the temporary password.</p>
      <form className="casmec-workflow-form" onSubmit={handleSubmit}>
        <label>
          Doctor full name
          <input name="fullName" value={form.fullName} onChange={updateField} maxLength={160} required />
        </label>
        <label>
          Username
          <input name="username" value={form.username} onChange={updateField} maxLength={100} required />
        </label>
        <label>
          Temporary password
          <input name="password" type="password" value={form.password} onChange={updateField} minLength={12} required />
        </label>
        <label>
          Specialization
          <input name="specialization" value={form.specialization} onChange={updateField} maxLength={120} required />
        </label>
        {error && <p className="casmec-error casmec-form-wide">{error}</p>}
        {saved && <p className="casmec-success casmec-form-wide">Doctor account created.</p>}
        <button className="casmec-primary casmec-form-wide" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Create doctor account"}
        </button>
      </form>
    </section>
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

function DoctorPatientsView({ patients }) {
  return (
    <DataTable
      title="Patients assigned to you"
      columns={["Patient", "Date of birth", "Phone", "Appointments", "Last appointment"]}
      rows={patients.map((patient) => [
        patient.fullName,
        patient.dateOfBirth || "Not set",
        patient.phone || "Not set",
        patient.appointmentCount,
        patient.lastAppointment || "Not scheduled",
      ])}
    />
  );
}

function DoctorAppointmentsView({ appointments, onSubmit }) {
  const [recordingAppointmentId, setRecordingAppointmentId] = useState(null);
  const [form, setForm] = useState({ diagnosis: "", findings: "", notes: "" });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  };

  const startRecording = (appointmentId) => {
    setRecordingAppointmentId(appointmentId);
    setForm({ diagnosis: "", findings: "", notes: "" });
    setError("");
    setSaved(false);
  };

  const saveVisit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await onSubmit("visits", { ...form, appointmentId: String(recordingAppointmentId) });
      setRecordingAppointmentId(null);
      setForm({ diagnosis: "", findings: "", notes: "" });
      setSaved(true);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="casmec-table-card casmec-doctor-appointments">
      <div className="casmec-table-heading">
        <div>
          <span>ASSIGNED TO YOUR DOCTOR ACCOUNT</span>
          <h3>Appointments and visit notes</h3>
        </div>
        <small>{appointments.length} ITEMS</small>
      </div>
      <div className="casmec-doctor-appointment-list">
        {appointments.length === 0 ? (
          <p className="casmec-empty">No appointments are assigned to you.</p>
        ) : appointments.map((appointment) => (
          <article key={appointment.id}>
            <div className="casmec-doctor-appointment-heading">
              <div>
                <h4>{appointment.patientName}</h4>
                <p>{appointment.scheduledAt} · {appointment.status.replaceAll("_", " ")}</p>
              </div>
              <span>{appointment.specialization}</span>
            </div>
            <p className="casmec-appointment-reason">{appointment.reason}</p>
            {appointment.status === "COMPLETED" ? (
              <p className="casmec-success">Visit recorded on this appointment.</p>
            ) : appointment.status === "CONFIRMED" || appointment.status === "CHECKED_IN" ? (
              recordingAppointmentId === appointment.id ? (
                <form className="casmec-workflow-form casmec-visit-form" onSubmit={saveVisit}>
                  <label>
                    Diagnosis
                    <textarea name="diagnosis" value={form.diagnosis} onChange={updateField} maxLength={1000} rows={2} required />
                  </label>
                  <label>
                    Findings
                    <textarea name="findings" value={form.findings} onChange={updateField} rows={3} required />
                  </label>
                  <label className="casmec-form-wide">
                    Notes
                    <textarea name="notes" value={form.notes} onChange={updateField} rows={2} />
                  </label>
                  {error && <p className="casmec-error casmec-form-wide">{error}</p>}
                  <button className="casmec-primary" type="submit" disabled={saving}>
                    {saving ? "Saving…" : "Save visit to appointment"}
                  </button>
                  <button type="button" onClick={() => setRecordingAppointmentId(null)}>Cancel</button>
                </form>
              ) : (
                <button className="casmec-secondary-action" type="button" onClick={() => startRecording(appointment.id)}>
                  Record visit
                </button>
              )
            ) : (
              <p className="casmec-empty">Waiting for front-desk confirmation before a visit can be recorded.</p>
            )}
          </article>
        ))}
      </div>
      {saved && <p className="casmec-success">Visit saved to the existing appointment row.</p>}
    </section>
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

function PatientRecordsView({ records, title = "MY MEDICAL RECORDS" }) {
  return (
    <section className="casmec-table-card">
      <div className="casmec-table-heading">
        <div>
          <span>{title}</span>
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
