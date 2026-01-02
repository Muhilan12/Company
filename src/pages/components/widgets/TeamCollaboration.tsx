import React from "react";
import { Plus } from "lucide-react";

const TeamCollaboration: React.FC = () => {
  const containerStyle: React.CSSProperties = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "clamp(16px, 4vw, 24px)",
    border: "1px solid #e5e7eb",
    width: "90%",
  };

  const headerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "20px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "clamp(14px, 3.5vw, 16px)",
    fontWeight: 600,
    color: "#1f2937",
  };

  const addButtonStyle: React.CSSProperties = {
    backgroundColor: "transparent",
    color: "#1f2937",
    border: "1px solid #e5e7eb",
    padding: "clamp(6px, 2.5vw, 8px) clamp(12px, 4vw, 16px)",
    borderRadius: "10px",
    fontSize: "clamp(12px, 3vw, 13px)",
    fontWeight: 500,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    whiteSpace: "nowrap",
  };

  const memberItemStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
    flexWrap: "wrap",
  };

  const avatarStyle = (color: string): React.CSSProperties => ({
    width: "clamp(36px, 10vw, 40px)",
    height: "clamp(36px, 10vw, 40px)",
    borderRadius: "50%",
    backgroundColor: color,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "clamp(12px, 3.5vw, 14px)",
    fontWeight: 600,
    color: "#ffffff",
    flexShrink: 0,
  });

  const memberInfoStyle: React.CSSProperties = {
    flex: 1,
    minWidth: "180px",
  };

  const memberNameStyle: React.CSSProperties = {
    fontSize: "clamp(13px, 3.5vw, 14px)",
    fontWeight: 600,
    color: "#1f2937",
    marginBottom: "2px",
  };

  const taskStyle: React.CSSProperties = {
    fontSize: "clamp(11px, 3vw, 12px)",
    color: "#6b7280",
    lineHeight: 1.4,
  };

  const taskHighlightStyle: React.CSSProperties = {
    color: "#166534",
    fontWeight: 500,
  };

  const statusBadgeStyle = (status: string): React.CSSProperties => ({
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "clamp(10px, 2.8vw, 11px)",
    fontWeight: 600,
    whiteSpace: "nowrap",
    backgroundColor:
      status === "Completed"
        ? "#dcfce7"
        : status === "In Progress"
        ? "#dbeafe"
        : "#fef3c7",
    color:
      status === "Completed"
        ? "#166534"
        : status === "In Progress"
        ? "#1d4ed8"
        : "#b45309",
  });

  const members = [
    { name: "Alexandra Deff", task: "Github Project Repository", status: "Completed", color: "#166534", initial: "A" },
    { name: "Edwin Adenike", task: "Integrate User Authentication System", status: "In Progress", color: "#eab308", initial: "E" },
    { name: "Isaac Oluwatemilorun", task: "Develop Search and Filter Functionality", status: "Pending", color: "#166534", initial: "I" },
    { name: "David Oshodi", task: "Responsive Layout for Homepage", status: "In Progress", color: "#8b5cf6", initial: "D" },
  ];

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <span style={titleStyle}>Team Collaboration</span>
        <button style={addButtonStyle}>
          <Plus size={16} />
          Add Member
        </button>
      </div>

      {members.map((member, index) => (
        <div key={index} style={memberItemStyle}>
          <div style={avatarStyle(member.color)}>{member.initial}</div>

          <div style={memberInfoStyle}>
            <div style={memberNameStyle}>{member.name}</div>
            <div style={taskStyle}>
              Working on <span style={taskHighlightStyle}>{member.task}</span>
            </div>
          </div>

          <span style={statusBadgeStyle(member.status)}>{member.status}</span>
        </div>
      ))}
    </div>
  );
};

export default TeamCollaboration;
