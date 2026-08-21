import React from "react";

const Resume = React.forwardRef((props, ref) => {
  const user = props.userData; // Dynamic resume details from API state

  return (
    <div
      ref={ref}
      id="resume"
      style={{
        padding: "35px",
        background: "#ffffff",
        color: "#1e293b",
        fontFamily: "'Helvetica Neue', Arial, sans-serif",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
        borderRadius: "4px",
        maxWidth: "800px",
        margin: "0 auto",
        lineHeight: "1.6",
      }}
    >
      {/* Header section */}
      <div style={{ borderBottom: "2px solid #4f46e5", paddingBottom: "15px", marginBottom: "20px" }}>
        <h2 style={{ fontSize: "28px", color: "#1e1b4b", margin: "0 0 6px 0", fontWeight: "700" }}>
          {user?.name || "Your Name"}
        </h2>
        <div style={{ fontSize: "14px", color: "#475569", display: "flex", flexWrap: "wrap", gap: "15px" }}>
          <span><strong>Email:</strong> {user?.email || "email@example.com"}</span>
          <span><strong>Phone:</strong> {user?.phone || "N/A"}</span>
        </div>
        <div style={{ fontSize: "14px", color: "#475569", marginTop: "4px" }}>
          <strong>Address:</strong> {user?.address || "N/A"}
        </div>
      </div>

      {/* Education */}
      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ fontSize: "16px", textTransform: "uppercase", color: "#4f46e5", margin: "0 0 8px 0", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0", paddingBottom: "4px" }}>
          Education
        </h3>
        <p style={{ margin: 0, fontSize: "14px", whiteSpace: "pre-line", color: "#334155" }}>
          {user?.education || "No education added yet."}
        </p>
      </div>

      {/* Skills */}
      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ fontSize: "16px", textTransform: "uppercase", color: "#4f46e5", margin: "0 0 8px 0", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0", paddingBottom: "4px" }}>
          Skills
        </h3>
        <p style={{ margin: 0, fontSize: "14px", whiteSpace: "pre-line", color: "#334155" }}>
          {user?.skills || "No skills added yet."}
        </p>
      </div>

      {/* Projects */}
      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ fontSize: "16px", textTransform: "uppercase", color: "#4f46e5", margin: "0 0 8px 0", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0", paddingBottom: "4px" }}>
          Projects
        </h3>
        <p style={{ margin: 0, fontSize: "14px", whiteSpace: "pre-line", color: "#334155" }}>
          {user?.projects || "No projects added yet."}
        </p>
      </div>

      {/* Experience */}
      <div style={{ marginBottom: "10px" }}>
        <h3 style={{ fontSize: "16px", textTransform: "uppercase", color: "#4f46e5", margin: "0 0 8px 0", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0", paddingBottom: "4px" }}>
          Experience
        </h3>
        <p style={{ margin: 0, fontSize: "14px", whiteSpace: "pre-line", color: "#334155" }}>
          {user?.experience || "No experience added yet."}
        </p>
      </div>
    </div>
  );
});

export default Resume;
