
import { useState, useEffect, useCallback, useRef } from "react";

const API = "http://localhost:5000/api";
const LIMIT = 80;
const RECOVERY_LIMIT = 75;
const INTERVAL = 30000;

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f7fb",
    color: "#1e293b",
    fontFamily: "Arial, sans-serif",
    padding: "24px",
  },
  container: { maxWidth: "1250px", margin: "auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "28px",
  },
  brand: { fontSize: "27px", fontWeight: "bold", color: "#172554" },
  muted: { color: "#64748b", fontSize: "13px" },
  button: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "11px 18px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  metrics: {
  display: "grid", 
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap:"16px",
  marginBottom: "22px",
},
card: {
  background: "white",
  borderRadius: "12px",
  padding: "24px",
  boxShadow: "0 2px 10px #0f172a0a",
  border: "1px solid #e2e8f0",
},
metricValue: {
  fontSize: "29px",
  fontWeight: "bold",
  margin: "12px 0",
  color: "#172554",
},
  progress: {
    height: "6px",
    background: "#e2e8f0",
    borderRadius: "10px",
    overflow: "hidden",
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  summaryNumber: { fontSize: "30px", margin: "12px 0" },
  section: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "22px",
    boxShadow: "0 2px 10px #0f172a0a",
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    marginTop: "7px",
    marginBottom: "15px",
    boxSizing: "border-box",
    fontSize: "14px",
  },
  label: { fontSize: "13px", fontWeight: "bold" },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "650px" },
  th: {
    textAlign: "left",
    padding: "13px",
    background: "#f8fafc",
    color: "#475569",
    fontSize: "13px",
    borderBottom: "1px solid #e2e8f0",
  },
  td: {
    padding: "14px 13px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "13px",
  },
  activity: {
    padding: "13px",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    flexWrap: "wrap",
  },
};

function MetricCard({ title, value, icon, color, percent, status }) {
  return (
    <div style={styles.card}>
      <div style={styles.metricTitle}>{icon} {title}</div>
      <div style={styles.metricValue}>{value}</div>

      {percent !== undefined && (
        <>
          <div style={styles.progress}>
            <div style={{
              width: `${Math.min(percent, 100)}%`,
              height: "100%",
              background: color || "#2563eb",
              borderRadius: "10px",
            }} />
          </div>
          <p style={{
            fontSize: "12px",
            color: color || "#64748b",
            marginBottom: 0,
          }}>
            {status}
          </p>
        </>
      )}
    </div>
  );
}

function App() {
  const [cpu, setCpu] = useState(65);
  const [memory, setMemory] = useState(60);
  const [incidents, setIncidents] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [lastChecked, setLastChecked] = useState("Not checked yet");

  const checking = useRef(false);

  const addActivity = useCallback((text, level = "INFO") => {
    setActivities(prev => [
      {
        id: Date.now() + Math.random(),
        text,
        level,
        time: new Date().toLocaleTimeString(),
      },
      ...prev,
    ].slice(0, 10));
  }, []);

  const loadIncidents = useCallback(async () => {
    try {
      const response = await fetch(`${API}/incidents`);
      if (!response.ok) throw new Error("Unable to load incidents");

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.incidents || [];

      setIncidents(list);
      return list;
    } catch (error) {
      setMessage("Backend connection failed. Check your server.");
      return null;
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  // Prevent duplicate active automatic incidents
  const createAutomaticIncident = async (
    currentList,
    incidentTitle,
    incidentDescription,
    incidentSeverity
  ) => {
    const normalizedTitle = incidentTitle.trim().toLowerCase();

    const alreadyActive = currentList.some(item =>
      (item.title || "").trim().toLowerCase() === normalizedTitle &&
      item.status !== "Resolved"
    );

    if (alreadyActive) return currentList;

    const response = await fetch(`${API}/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: incidentTitle,
        description: incidentDescription,
        severity: incidentSeverity,
      }),
    });

    if (!response.ok) throw new Error("Incident creation failed");

    addActivity(`${incidentTitle} detected`, "WARNING");

    return (await loadIncidents()) || currentList;
  };

  // Automatically resolve incidents when metrics recover
  const resolveAutomaticIncident = async (currentList, incidentTitle) => {
    const activeIncidents = currentList.filter(
      item =>
        item.title === incidentTitle &&
        item.status !== "Resolved"
    );

    let changed = false;

    for (const incident of activeIncidents) {
      const response = await fetch(`${API}/incidents/${incident._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Resolved" }),
      });

      if (response.ok) {
        changed = true;
        addActivity(`${incidentTitle} automatically resolved`, "SUCCESS");
      }
    }

    if (changed) {
      return (await loadIncidents()) || currentList;
    }

    return currentList;
  };

  // System monitoring
  const monitorSystem = useCallback(async () => {
    if (checking.current) return;

    checking.current = true;
    setLoading(true);
    setMessage("");

    try {
      const currentCPU = Math.floor(Math.random() * 61) + 40;
      const currentMemory = Math.floor(Math.random() * 51) + 40;

      setCpu(currentCPU);
      setMemory(currentMemory);
      setLastChecked(new Date().toLocaleTimeString());

      let currentList = await loadIncidents();

      if (currentList === null) {
        throw new Error("Could not fetch incidents");
      }

      // CPU check
      if (currentCPU >= LIMIT) {
        currentList = await createAutomaticIncident(
          currentList,
          "High CPU Usage",
          `CPU usage reached ${currentCPU}%. System threshold exceeded.`,
          currentCPU >= 95 ? "Critical" : "High"
        );
      } else if (currentCPU < RECOVERY_LIMIT) {
        currentList = await resolveAutomaticIncident(
          currentList,
          "High CPU Usage"
        );
      }

      // Memory check
      if (currentMemory >= LIMIT) {
        currentList = await createAutomaticIncident(
          currentList,
          "High Memory Usage",
          `Memory usage reached ${currentMemory}%. System threshold exceeded.`,
          currentMemory >= 90 ? "Critical" : "High"
        );
      } else if (currentMemory < RECOVERY_LIMIT) {
        currentList = await resolveAutomaticIncident(
          currentList,
          "High Memory Usage"
        );
      }

      addActivity(
        `Monitoring completed. CPU: ${currentCPU}% | Memory: ${currentMemory}%`,
        currentCPU >= LIMIT || currentMemory >= LIMIT ? "WARNING" : "INFO"
      );

      setMessage("Monitoring check completed successfully.");
    } catch (error) {
      setMessage(error.message || "Monitoring failed.");
    } finally {
      checking.current = false;
      setLoading(false);
    }
  }, [loadIncidents, addActivity]);

  // Automatic monitoring every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      monitorSystem();
    }, INTERVAL);

    return () => clearInterval(timer);
  }, [monitorSystem]);

  // Manual incident creation
  const createIncident = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      setMessage("Please enter title and description.");
      return;
    }

    try {
      const response = await fetch(`${API}/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, severity }),
      });

      if (!response.ok) throw new Error("Incident creation failed");

      setTitle("");
      setDescription("");
      setSeverity("Medium");

      await loadIncidents();
      addActivity("New incident created manually", "SUCCESS");
      setMessage("Incident created successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Incident counts
  const openCount = incidents.filter(
    item => item.status === "Open"
  ).length;

  const resolvedCount = incidents.filter(
    item => item.status === "Resolved"
  ).length;

  const criticalCount = incidents.filter(
    item =>
      ["High", "Critical"].includes(item.severity) &&
      item.status !== "Resolved"
  ).length;

  const filteredIncidents = incidents.filter(item => {
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const statusColor = status => {
    if (status === "Resolved") return "#16a34a";
    if (status === "In Progress") return "#2563eb";
    return "#dc2626";
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <header style={styles.header}>
          <div>
            <div style={styles.brand}>☁ Cloud-Monitor</div>
            <p style={styles.muted}>
              Infrastructure Monitoring & Incident Management
            </p>
          </div>

          <div style={{
            color: "#16a34a",
            fontWeight: "bold",
            fontSize: "14px",
          }}>
            ● Monitoring Active
          </div>
        </header>

        {/* System Overview */}
        <h2>System Overview</h2>
        <p style={styles.muted}>
          Live simulated infrastructure metrics
        </p>

        <div style={styles.metrics}>
          <MetricCard
            title="CPU Usage"
            value={`${cpu}%`}
            icon="⚡"
            color={cpu >= LIMIT ? "#dc2626" : "#2563eb"}
            percent={cpu}
            status={cpu >= LIMIT ? "High usage" : "Normal usage"}
          />

          <MetricCard
            title="Memory Usage"
            value={`${memory}%`}
            icon="💾"
            color={memory >= LIMIT ? "#dc2626" : "#2563eb"}
            percent={memory}
            status={memory >= LIMIT ? "High usage" : "Normal usage"}
          />

          <MetricCard
            title="System Uptime"
            value="99.9%"
            icon="◷"
          />

          <MetricCard
            title="Total Incidents"
            value={incidents.length}
            icon="▤"
          />
        </div>

        {/* Incident Summary */}
        <div style={styles.summary}>
          <div style={styles.card}>
            <p style={styles.muted}>🚨 Open Incidents</p>
            <h1 style={{ ...styles.summaryNumber, color: "#dc2626" }}>
              {openCount}
            </h1>
            <small style={styles.muted}>Currently active</small>
          </div>

          <div style={styles.card}>
            <p style={styles.muted}>✅ Resolved Incidents</p>
            <h1 style={{ ...styles.summaryNumber, color: "#16a34a" }}>
              {resolvedCount}
            </h1>
            <small style={styles.muted}>Successfully resolved</small>
          </div>

          <div style={styles.card}>
            <p style={styles.muted}>⚠️ High Priority</p>
            <h1 style={{ ...styles.summaryNumber, color: "#d97706" }}>
              {criticalCount}
            </h1>
            <small style={styles.muted}>
              High and Critical open incidents
            </small>
          </div>
        </div>

        {/* Monitoring */}
        <section style={styles.section}>
          <h2>System Monitoring</h2>
          <p style={styles.muted}>
            CPU and memory are checked automatically every 30 seconds.
            Threshold: {LIMIT}%.
          </p>

          <p style={styles.muted}>
            Last monitoring check: {lastChecked}
          </p>

          <button
            style={styles.button}
            onClick={monitorSystem}
            disabled={loading}
          >
            {loading ? "Checking..." : "⚡ Run System Monitoring Check"}
          </button>

          {message && (
            <p style={{ color: "#2563eb", marginTop: "12px" }}>
              {message}
            </p>
          )}
        </section>

        {/* Create Incident */}
        <section style={styles.section}>
          <h2>Create New Incident</h2>
          <p style={styles.muted}>
            Report a new infrastructure issue
          </p>

          <form onSubmit={createIncident}>
            <label style={styles.label}>Incident Title</label>
            <input
              style={styles.input}
              placeholder="Enter incident title"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />

            <label style={styles.label}>Description</label>
            <textarea
              style={{ ...styles.input, minHeight: "85px" }}
              placeholder="Enter incident description"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <label style={styles.label}>Severity</label>
            <select
              style={styles.input}
              value={severity}
              onChange={e => setSeverity(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>

            <button type="submit" style={styles.button}>
              + Create Incident
            </button>
          </form>
        </section>

        {/* Incident Management */}
        <section style={styles.section}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}>
            <div>
              <h2>Incident Management</h2>
              <p style={styles.muted}>
                View and manage all reported incidents
              </p>
            </div>

            <button
              style={styles.button}
              onClick={loadIncidents}
            >
              ↻ Refresh
            </button>
          </div>

          <div style={{
            display: "flex",
            gap: "12px",
            margin: "18px 0",
            flexWrap: "wrap",
          }}>
            <input
              style={{ ...styles.input, flex: "1", minWidth: "180px", margin: 0 }}
              placeholder="Search incidents..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              style={{ ...styles.input, width: "170px", margin: 0 }}
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Incident</th>
                  <th style={styles.th}>Severity</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Created</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map(item => (
                  <tr key={item._id}>
                    <td style={styles.td}>
                      <strong>{item.title}</strong>
                      <p style={styles.muted}>{item.description}</p>
                    </td>

                    <td style={styles.td}>{item.severity}</td>

                    <td style={styles.td}>
                      <span style={{
                        color: statusColor(item.status),
                        fontWeight: "bold",
                      }}>
                        ● {item.status}
                      </span>
                    </td>

                    <td style={styles.td}>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))}

                {filteredIncidents.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{
                      ...styles.td,
                      textAlign: "center",
                      color: "#64748b",
                    }}>
                      No incidents found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activity */}
        <section style={styles.section}>
          <h2>Recent Activity</h2>
          <p style={styles.muted}>
            Latest monitoring events and system activities
          </p>

          {activities.length === 0 ? (
            <p style={styles.muted}>No recent activity yet.</p>
          ) : (
            activities.map(activity => (
              <div key={activity.id} style={styles.activity}>
                <div>
                  <strong>{activity.text}</strong>
                  <p style={styles.muted}>{activity.time}</p>
                </div>

                <span style={{
                  color:
                    activity.level === "WARNING" ? "#d97706" :
                    activity.level === "SUCCESS" ? "#16a34a" : "#2563eb",
                  fontWeight: "bold",
                  fontSize: "12px",
                }}>
                  {activity.level}
                </span>
              </div>
            ))
          )}
        </section>

        <p style={{
          textAlign: "center",
          color: "#94a3b8",
          fontSize: "12px",
          padding: "12px",
        }}>
          CloudMonitor © 2026 | Infrastructure Monitoring System
        </p>

      </div>
    </div>
  );
}

export default App;
