import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_ENDPOINTS } from "../../../../config/api";
import Loader from "../../../Loader";
import { useNavigate } from "react-router-dom"; // Added import

import { 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  X,
  ChevronRight,
  Calendar,
  User,
  ArrowLeft // Added icon
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string;
  status: "pending" | "in_progress" | "completed";
  due_date?: string;
  priority?: string;
  created_at?: string;
}

// PageLoader component
const PageLoader: React.FC = () => {
  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      width: "100vw",
      background: "linear-gradient(135deg, #667EEA 0%, #764BA2 100%)",
      position: "fixed",
      top: 0,
      left: 0,
      zIndex: 9999
    }}>
      <div style={{
        textAlign: "center",
        color: "white"
      }}>
        <div style={{
          width: "80px",
          height: "80px",
          border: "4px solid rgba(255, 255, 255, 0.3)",
          borderTop: "4px solid white",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          margin: "0 auto 20px"
        }} />
        <h1 style={{
          fontSize: "32px",
          fontWeight: "700",
          marginBottom: "10px",
          background: "linear-gradient(to right, #ffffff, rgba(255, 255, 255, 0.8))",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent"
        }}>
          TaskFlow
        </h1>
        <p style={{
          fontSize: "16px",
          opacity: "0.8"
        }}>
          Loading your tasks...
        </p>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const AssignedTasks: React.FC = () => {
  const navigate = useNavigate(); // Added hook
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchAssignedTasks();
  }, []);

  const fetchAssignedTasks = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await axios.get(API_ENDPOINTS.ASSIGNED_TASKS, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(response.data);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setTasks([]);
      } else if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        window.location.href = "/login";
      } else {
        showNotification("Failed to fetch tasks", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    setUpdatingStatus(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await axios.patch(
        `${API_ENDPOINTS.TASKS}/${taskId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          params: { status: newStatus }
        }
      );

      // Update local state
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, status: newStatus as any } : task
      ));

      if (selectedTask?.id === taskId) {
        setSelectedTask({ ...selectedTask, status: newStatus as any });
      }

      showNotification("Task status updated successfully", "success");
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || "Failed to update task status";
      showNotification(errorMsg, "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const showNotification = (message: string, type: "success" | "error") => {
    const notifDiv = document.createElement("div");
    notifDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === "success" ? "#D1FAE5" : "#FEE2E2"};
      color: ${type === "success" ? "#065F46" : "#DC2626"};
      padding: 16px 24px;
      border-radius: 12px;
      box-shadow: 0 10px 25px ${type === "success" ? "rgba(16, 185, 129, 0.2)" : "rgba(220, 38, 38, 0.2)"};
      z-index: 10000;
      animation: slideInRight 0.3s ease;
      display: flex;
      align-items: center;
      gap: 10px;
      border-left: 4px solid ${type === "success" ? "#10B981" : "#DC2626"};
    `;
    notifDiv.innerHTML = `
      <span style="font-size: 20px">${type === "success" ? "✅" : "⚠️"}</span>
      <span style="font-weight: 500">${message}</span>
    `;
    
    const style = document.createElement("style");
    style.textContent = `
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(100px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notifDiv);

    setTimeout(() => {
      notifDiv.style.animation = "slideInRight 0.3s ease reverse";
      setTimeout(() => {
        document.body.removeChild(notifDiv);
      }, 300);
    }, 3000);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "completed":
        return {
          icon: <CheckCircle2 size={20} />,
          color: "#10B981",
          bg: "#D1FAE5",
          label: "Completed"
        };
      case "in_progress":
        return {
          icon: <Clock size={20} />,
          color: "#F59E0B",
          bg: "#FEF3C7",
          label: "In Progress"
        };
      default:
        return {
          icon: <AlertCircle size={20} />,
          color: "#6B7280",
          bg: "#F3F4F6",
          label: "Pending"
        };
    }
  };

  const handleBackClick = () => {
    navigate(-1); // Go back to previous page
  };

  const TaskDetailsModal = () => {
    if (!selectedTask) return null;

    const statusConfig = getStatusConfig(selectedTask.status);

    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.5)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px",
          animation: "fadeIn 0.3s ease"
        }}
        onClick={() => setSelectedTask(null)}
      >
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            maxWidth: "600px",
            width: "100%",
            maxHeight: "90vh",
            overflow: "auto",
            boxShadow: "0 25px 50px rgba(0, 0, 0, 0.25)",
            animation: "slideUp 0.3s ease"
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div style={{
            padding: "24px",
            borderBottom: "1px solid #E5E7EB",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <h2 style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: "700",
              color: "#1F2937"
            }}>
              Task Details
            </h2>
            <button
              onClick={() => setSelectedTask(null)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "8px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#F3F4F6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "none";
              }}
            >
              <X size={24} color="#6B7280" />
            </button>
          </div>

          {/* Content */}
          <div style={{ padding: "24px" }}>
            {/* Title */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: "8px"
              }}>
                Title
              </label>
              <p style={{
                margin: 0,
                fontSize: "18px",
                fontWeight: "600",
                color: "#1F2937"
              }}>
                {selectedTask.title}
              </p>
            </div>

            {/* Description */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: "8px"
              }}>
                Description
              </label>
              <p style={{
                margin: 0,
                fontSize: "16px",
                color: "#4B5563",
                lineHeight: "1.6"
              }}>
                {selectedTask.description || "No description provided"}
              </p>
            </div>

            {/* Current Status */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: "8px"
              }}>
                Current Status
              </label>
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 16px",
                background: statusConfig.bg,
                borderRadius: "8px",
                color: statusConfig.color,
                fontWeight: "600"
              }}>
                {statusConfig.icon}
                {statusConfig.label}
              </div>
            </div>

            {/* Update Status */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: "12px"
              }}>
                Update Status
              </label>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "12px"
              }}>
                {["pending", "in_progress", "completed"].map((status) => {
                  const config = getStatusConfig(status);
                  const isActive = selectedTask.status === status;
                  
                  return (
                    <button
                      key={status}
                      onClick={() => updateTaskStatus(selectedTask.id, status)}
                      disabled={updatingStatus || isActive}
                      style={{
                        padding: "12px",
                        border: isActive ? `2px solid ${config.color}` : "2px solid #E5E7EB",
                        borderRadius: "8px",
                        background: isActive ? config.bg : "white",
                        color: isActive ? config.color : "#6B7280",
                        cursor: updatingStatus || isActive ? "not-allowed" : "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "8px",
                        fontWeight: "600",
                        fontSize: "14px",
                        transition: "all 0.2s",
                        opacity: updatingStatus || isActive ? 0.6 : 1
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive && !updatingStatus) {
                          e.currentTarget.style.background = config.bg;
                          e.currentTarget.style.borderColor = config.color;
                          e.currentTarget.style.color = config.color;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive && !updatingStatus) {
                          e.currentTarget.style.background = "white";
                          e.currentTarget.style.borderColor = "#E5E7EB";
                          e.currentTarget.style.color = "#6B7280";
                        }
                      }}
                    >
                      {config.icon}
                      {config.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </div>
    );
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667EEA 0%, #764BA2 100%)",
      padding: "40px 20px"
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto"
      }}>
        {/* Back Button */}
        <button
          onClick={handleBackClick}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            borderRadius: "12px",
            padding: "12px 20px 12px 16px",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            color: "white",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            marginBottom: "30px",
            transition: "all 0.3s ease",
            backdropFilter: "blur(10px)"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
            e.currentTarget.style.transform = "translateX(-4px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
            e.currentTarget.style.transform = "translateX(0)";
          }}
        >
          <ArrowLeft size={20} />
          Back
        </button>

        {/* Header */}
        <div style={{
          marginBottom: "40px",
          textAlign: "center"
        }}>
          <h1 style={{
            fontSize: "42px",
            fontWeight: "700",
            color: "white",
            margin: "0 0 12px 0",
            letterSpacing: "-0.5px"
          }}>
            My Assigned Tasks
          </h1>
          <p style={{
            fontSize: "18px",
            color: "rgba(255, 255, 255, 0.9)",
            margin: 0
          }}>
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"} assigned to you
          </p>
        </div>

        {/* Tasks Grid */}
        {tasks.length === 0 ? (
          <div style={{
            background: "white",
            borderRadius: "16px",
            padding: "60px 40px",
            textAlign: "center",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)"
          }}>
            <div style={{ fontSize: "64px", marginBottom: "20px" }}>📋</div>
            <h2 style={{
              fontSize: "24px",
              fontWeight: "700",
              color: "#1F2937",
              margin: "0 0 12px 0"
            }}>
              No Tasks Assigned
            </h2>
            <p style={{
              fontSize: "16px",
              color: "#6B7280",
              margin: 0
            }}>
              You don't have any tasks assigned at the moment
            </p>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "24px"
          }}>
            {tasks.map((task) => {
              const statusConfig = getStatusConfig(task.status);
              
              return (
                <div
                  key={task.id}
                  style={{
                    background: "white",
                    borderRadius: "16px",
                    padding: "24px",
                    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden"
                  }}
                  onClick={() => setSelectedTask(task)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 12px 24px rgba(0, 0, 0, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.1)";
                  }}
                >
                  {/* Status Badge */}
                  <div style={{
                    position: "absolute",
                    top: "16px",
                    right: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "6px 12px",
                    background: statusConfig.bg,
                    borderRadius: "20px",
                    color: statusConfig.color,
                    fontSize: "12px",
                    fontWeight: "600"
                  }}>
                    {statusConfig.icon}
                  </div>

                  {/* Task Content */}
                  <h3 style={{
                    fontSize: "20px",
                    fontWeight: "700",
                    color: "#1F2937",
                    margin: "0 0 12px 0",
                    paddingRight: "40px"
                  }}>
                    {task.title}
                  </h3>

                  <p style={{
                    fontSize: "14px",
                    color: "#6B7280",
                    margin: "0 0 20px 0",
                    lineHeight: "1.6",
                    display: "-webkit-box",
                    WebkitLineClamp: "2",
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden"
                  }}>
                    {task.description || "No description provided"}
                  </p>

                  {/* View Details Button */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: "16px",
                    borderTop: "1px solid #E5E7EB"
                  }}>
                    <span style={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#667EEA"
                    }}>
                      View Details
                    </span>
                    <ChevronRight size={20} color="#667EEA" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      <TaskDetailsModal />
    </div>
  );
};

export default AssignedTasks;