
import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

const API_URL = "https://izhinga-scam.vercel.app/api/local-guru/consent";

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f7fb",
    padding: "28px",
    fontFamily: "Inter, Arial, sans-serif",
    color: "#1e293b",
  },
  container: {
    maxWidth: "1250px",
    margin: "auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "25px",
  },
  heading: {
    fontSize: "26px",
    fontWeight: 750,
    margin: 0,
    color: "#172554",
  },
  subtitle: {
    color: "#64748b",
    fontSize: "14px",
    marginTop: "7px",
  },
  button: {
    border: "none",
    borderRadius: "9px",
    padding: "11px 20px",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "14px",
  },
  back: {
    background: "#e8eef7",
    color: "#334155",
  },
  searchCard: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "15px",
    padding: "24px",
    marginBottom: "25px",
    boxShadow: "0 4px 15px rgba(15,23,42,0.04)",
  },
  searchGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr auto",
    gap: "15px",
    alignItems: "end",
    marginTop: "20px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: 650,
    color: "#475569",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    height: "44px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    padding: "0 12px",
    fontSize: "14px",
    outline: "none",
  },
  primary: {
    background: "#2563eb",
    color: "#fff",
  },
  section: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "22px",
    marginBottom: "20px",
    boxShadow: "0 3px 12px rgba(15,23,42,0.035)",
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#1e3a8a",
    margin: "0 0 18px",
    paddingBottom: "12px",
    borderBottom: "1px solid #edf1f6",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "18px",
  },
  field: {
    minWidth: 0,
  },
  fieldLabel: {
    fontSize: "12px",
    color: "#64748b",
    marginBottom: "5px",
  },
  fieldValue: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#1e293b",
    overflowWrap: "anywhere",
  },
  status: {
    display: "inline-block",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 700,
    background: "#e0f2fe",
    color: "#0369a1",
  },
  error: {
    background: "#fff1f2",
    border: "1px solid #fecdd3",
    color: "#be123c",
    padding: "13px",
    borderRadius: "9px",
    marginTop: "15px",
    fontSize: "14px",
  },
  empty: {
    textAlign: "center",
    background: "#fff",
    borderRadius: "14px",
    padding: "45px 20px",
    border: "1px dashed #cbd5e1",
    color: "#64748b",
  },
  mapLink: {
    display: "inline-block",
    marginTop: "12px",
    background: "#eaf2ff",
    color: "#1d4ed8",
    padding: "9px 14px",
    borderRadius: "8px",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 650,
  },
};

function Field({ label, value }) {
  return (
    <div style={styles.field}>
      <div style={styles.fieldLabel}>{label}</div>
      <div style={styles.fieldValue}>
        {value === null || value === undefined || value === ""
          ? "-"
          : String(value)}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={styles.section}>
      <h3 style={styles.sectionTitle}>{title}</h3>
      {children}
    </div>
  );
}

function isLocationFresh(item) {
  if (!item.liveLocation || !item.locationUpdatedAt) return false;

  const updated = new Date(item.locationUpdatedAt).getTime();
  const age = Date.now() - updated;

  return Number.isFinite(updated) && age >= 0 && age < 30 * 60 * 1000;
}

export default function LocalGuru() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawPhone = searchParams.get("phone_number");
  const msisdn = rawPhone
    ? rawPhone.replace(/\D/g, "").slice(-10)
    : "";

  const [userId, setUserId] = useState("");
  const [mobile, setMobile] = useState(msisdn);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = useCallback(async () => {
    if (!userId.trim() && !mobile.trim()) {
      setError("Please enter User ID or Mobile Number");
      return;
    }

    setLoading(true);
    setError("");
    setItems([]);

    try {
      const params = new URLSearchParams();

      if (userId.trim()) {
        params.append("userId", userId.trim());
      }

      if (mobile.trim()) {
        const phone = mobile.replace(/\D/g, "").slice(-10);

        if (phone.length < 6) {
          throw new Error("Please enter a valid mobile number");
        }

        params.append("phone", phone);
      }

      const response = await fetch(`${API_URL}?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === "success") {
        setItems(data.items || []);

        if (!data.items?.length) {
          setError("No Local Guru records found.");
        }
      } else {
        setError("Unable to fetch records.");
      }
    } catch (err) {
      console.error("Local Guru Error:", err);
      setError(err.message || "Failed to fetch Local Guru records.");
    } finally {
      setLoading(false);
    }
  }, [userId, mobile]);

  // Automatically search when the page opens with a phone number.
  useEffect(() => {
    if (msisdn) {
      handleSearch();
    }
  }, [msisdn, handleSearch]);

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>Local Guru</h1>
            <div style={styles.subtitle}>
              Customer consent and location information
            </div>
          </div>

          <button
            style={{ ...styles.button, ...styles.back }}
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
        </div>

        {/* Search */}
        <div style={styles.searchCard}>
          <h3 style={{ margin: 0, fontSize: "17px" }}>
            Search Customer
          </h3>

          <p style={{ color: "#64748b", fontSize: "13px", marginTop: "6px" }}>
            Search using User ID, mobile number, or both.
          </p>

          <div className="lg-search-grid" style={styles.searchGrid}>
            <div>
              <label style={styles.label}>User ID</label>
              <input
                style={styles.input}
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter User ID"
              />
            </div>

            <div>
              <label style={styles.label}>Mobile Number</label>
              <input
                style={styles.input}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Enter Mobile Number"
              />
            </div>

            <button
              style={{
                ...styles.button,
                ...styles.primary,
                height: "44px",
                opacity: loading ? 0.65 : 1,
              }}
              onClick={handleSearch}
              disabled={loading}
            >
              {loading ? "Searching..." : "Search →"}
            </button>
          </div>

          {error && <div style={styles.error}>{error}</div>}
        </div>

        {/* Loading */}
        {loading && (
          <div style={styles.empty}>
            <div style={{ fontSize: "25px", marginBottom: "10px" }}>
              ⏳
            </div>
            <strong>Searching Local Guru records...</strong>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && items.length === 0 && (
          <div style={styles.empty}>
            <div style={{ fontSize: "32px", marginBottom: "10px" }}>
              🔍
            </div>
            <strong>No customer selected</strong>
            <p style={{ fontSize: "13px" }}>
              Enter a User ID or mobile number to search.
            </p>
          </div>
        )}

        {/* Results */}
        {!loading && items.map((item) => {
          const locationFresh = isLocationFresh(item);
          const location = item.liveLocation;

          const mapUrl = locationFresh
            ? `https://www.google.com/maps?q=${encodeURIComponent(
                `${location.latitude},${location.longitude}`
              )}`
            : "";

          return (
            <div key={item.consentId}>

              {/* Customer overview */}
              <Section title="👤 Customer Overview">
                <div style={styles.grid}>
                  <Field label="Consent ID" value={item.consentId} />
                  <Field label="User ID" value={item.userId} />
                  <Field label="Customer Name" value={item.profile?.name} />
                  <Field label="Mobile Number" value={item.profile?.phone} />
                  <Field label="Action" value={item.action} />

                  <div>
                    <div style={styles.fieldLabel}>Status</div>
                    <span style={styles.status}>
                      {item.status || "Unknown"}
                    </span>
                  </div>
                </div>
              </Section>

              {/* Consent */}
              <Section title="✓ Consent Information">
                <div style={styles.grid}>
                  <Field
                    label="Live Location Consent"
                    value={item.consent?.liveLocation ? "Granted" : "Not Granted"}
                  />
                  <Field
                    label="Trip Details Consent"
                    value={item.consent?.tripDetails ? "Granted" : "Not Granted"}
                  />
                  <Field
                    label="Profile Consent"
                    value={item.consent?.profile ? "Granted" : "Not Granted"}
                  />
                </div>
              </Section>

              {/* Emergency Contact */}
              <Section title="☎ Emergency Contact">
                <div style={styles.grid}>
                  <Field
                    label="Contact Name"
                    value={item.profile?.emergencyContact?.name}
                  />
                  <Field
                    label="Contact Phone"
                    value={item.profile?.emergencyContact?.phone}
                  />
                  <Field
                    label="Relation"
                    value={item.profile?.emergencyContact?.relation}
                  />
                </div>
              </Section>

              {/* Trip Details */}
              <Section title="✈ Trip Information">
                <div style={styles.grid}>
                  <Field label="Booking ID" value={item.tripDetails?.bookingId} />
                  <Field label="Stay Name" value={item.tripDetails?.stayName} />
                  <Field label="Stay Address" value={item.tripDetails?.stayAddress} />
                  <Field label="Check In" value={item.tripDetails?.checkIn} />
                  <Field label="Check Out" value={item.tripDetails?.checkOut} />
                </div>
              </Section>

              {/* Location */}
              <Section title="📍 Live Location">
                {locationFresh ? (
                  <>
                    <div style={styles.grid}>
                      <Field label="Latitude" value={location.latitude} />
                      <Field label="Longitude" value={location.longitude} />
                      <Field
                        label="Accuracy"
                        value={
                          location.accuracyMeters != null
                            ? `${location.accuracyMeters} meters`
                            : "-"
                        }
                      />
                      <Field
                        label="Last Updated"
                        value={item.locationUpdatedAt}
                      />
                    </div>

                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={styles.mapLink}
                    >
                      Open Location in Google Maps ↗
                    </a>
                  </>
                ) : (
                  <div style={{ color: "#b45309", fontSize: "14px" }}>
                    Location unavailable or expired.
                  </div>
                )}
              </Section>

              {/* Issues */}
              <Section title="⚠ Issues">
                {item.issues?.length ? (
                  <ul style={{ paddingLeft: "20px", margin: 0 }}>
                    {item.issues.map((issue, index) => (
                      <li
                        key={index}
                        style={{
                          marginBottom: "10px",
                          color: "#475569",
                          fontSize: "14px",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {typeof issue === "string"
                          ? issue
                          : JSON.stringify(issue)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span style={{ color: "#64748b", fontSize: "14px" }}>
                    No issues found.
                  </span>
                )}
              </Section>

            </div>
          );
        })}
      </div>

      {/* Responsive styling */}
      <style>{`
        @media (max-width: 768px) {
          .lg-search-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
