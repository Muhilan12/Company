import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_ENDPOINTS } from "../config/api";
import Loader from "./Loader";
import "../styles/auth.scss";
import { useNavigate } from "react-router-dom";
import { 
   Mail, Lock
} from "lucide-react";

// Import images
const LOGIN_IMAGE = "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";

// Props interface
interface LoginProps {
  onLogin?: () => void; // Make it optional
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
          Loading your workspace...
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

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const navigate = useNavigate();

  // Check for remembered email on component mount
  useEffect(() => {
    const rememberedEmail = localStorage.getItem("remembered_email");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }

    // Simulate page loading
    const timer = setTimeout(() => {
      setPageLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleLoginSuccess = () => {
    if (onLogin) {
      onLogin();
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const res = await axios.post(API_ENDPOINTS.LOGIN, formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      // Store tokens and user data
      localStorage.setItem("access_token", res.data.access_token);
      localStorage.setItem("user_id", res.data.user_id);
      
      // Store organization data
      if (res.data.organizations && res.data.organizations.length > 0) {
        localStorage.setItem("organizations", JSON.stringify(res.data.organizations));
      }
      
      if (rememberMe) {
        localStorage.setItem("remembered_email", email);
      } else {
        localStorage.removeItem("remembered_email");
      }

      // Call onLogin callback
      handleLoginSuccess();

      // Determine redirect path based on role
      let redirectPath = "/dashboard"; // default fallback
      let roleText = "User";

      if (res.data.needs_organization_setup) {
        // User has no organization, redirect to setup or default dashboard
        redirectPath = "/dashboard";
        roleText = "User";
      } else if (res.data.organizations && res.data.organizations.length > 0) {
        // Get the first organization's role (you can modify this logic for multiple orgs)
        const primaryRole = res.data.organizations[0].role.toLowerCase();
        
        if (primaryRole === "manager") {
          redirectPath = "/managerDashboard";
          roleText = "Manager";
        } else if (primaryRole === "worker") {
          redirectPath = "/workerDashboard";
          roleText = "Worker";
        } else {
          // Handle other roles or default
          redirectPath = "/dashboard";
          roleText = "User";
        }
      }

      // Show success message with better UX
      const overlayContainer = document.createElement("div");
      overlayContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
        z-index: 10000;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease;
      `;

      // Add CSS animations
      const style = document.createElement("style");
      style.textContent = `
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
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
      `;
      document.head.appendChild(style);

     
      overlayContainer.innerHTML = `
        <div style="
          text-align: center;
          color: white;
          animation: slideUp 0.5s ease;
        ">
          <div style="font-size: 64px; margin-bottom: 24px;">✅</div>
          
          <h1 style="
            font-size: 42px;
            font-weight: 700;
            margin: 0 0 16px 0;
            letter-spacing: -0.5px;
          ">Welcome Back, ${roleText}!</h1>
          
          <p style="
            font-size: 20px;
            margin: 0 0 40px 0;
            opacity: 0.95;
            font-weight: 300;
          ">Let's get those tasks done today</p>
          
          <div style="
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
          ">
            <!-- Loader -->
            <div style="
              width: 48px;
              height: 48px;
              border: 4px solid rgba(255, 255, 255, 0.3);
              border-top-color: white;
              border-radius: 50%;
              animation: spin 1s linear infinite;
            "></div>
            
            <p style="
              font-size: 16px;
              margin: 0;
              opacity: 0.9;
              animation: pulse 1.5s ease-in-out infinite;
            ">Loading your ${roleText.toLowerCase()} dashboard...</p>
          </div>
        </div>
      `;

      document.body.appendChild(overlayContainer);

      // Redirect to appropriate dashboard after animation
      setTimeout(() => {
        overlayContainer.style.animation = "fadeOut 0.3s ease";
        setTimeout(() => {
          document.body.removeChild(overlayContainer);
          navigate(redirectPath);
        }, 300);
      }, 2000);

    } catch (err: any) {
      // Show error message with better UX
      const errorMsg = err.response?.data?.detail || "Login failed. Please check your credentials.";
      
      const errorDiv = document.createElement("div");
      errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #FEE2E2;
        color: #DC2626;
        padding: 16px 24px;
        border-radius: 12px;
        boxShadow: 0 10px 25px rgba(220, 38, 38, 0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
        border-left: 4px solid #DC2626;
      `;
      errorDiv.innerHTML = `
        <span style="font-size: 20px">⚠️</span>
        <div>
          <strong style="display: block; margin-bottom: 4px">Login Failed</strong>
          <span style="font-size: 14px; opacity: 0.9">${errorMsg}</span>
        </div>
      `;
      document.body.appendChild(errorDiv);

      setTimeout(() => {
        errorDiv.style.animation = "slideOut 0.3s ease";
        setTimeout(() => {
          document.body.removeChild(errorDiv);
        }, 300);
      }, 4000);
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <PageLoader />;
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="auth-container">
      <div className="auth-background"></div>
      
      <div className="auth-wrapper">
        <div className="auth-left-panel">
          <div className="panel-overlay"></div>
          <div 
            className="panel-image"
            style={{ backgroundImage: `url(${LOGIN_IMAGE})` }}
          ></div>
          <div className="panel-content">
            <div className="logo" style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "15px", 
              marginBottom: "30px" 
            }}>
              <div style={{
                width: "50px",
                height: "50px",
                background: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                color: "white",
                border: "1px solid rgba(255, 255, 255, 0.2)"
              }}>
                ✓
              </div>
              <h1 style={{
                fontSize: "32px",
                fontWeight: "700",
                letterSpacing: "-0.5px",
                background: "linear-gradient(to right, #ffffff, rgba(255, 255, 255, 0.8))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}>
                TaskFlow
              </h1>
            </div>
            
            <p style={{
              fontSize: "20px",
              opacity: "0.9",
              marginBottom: "30px",
              lineHeight: "1.6",
              color: "white"
            }}>
              Organize. Execute. Succeed.
            </p>

            {/* Image Container with Better Styling */}
            <div style={{
              width: "100%",
              margin: "30px 0",
              position: "relative",
              overflow: "hidden",
              borderRadius: "16px",
              boxShadow: "0 15px 35px rgba(0, 0, 0, 0.25)"
            }}>
              <img
                src="https://media.istockphoto.com/id/1279502184/photo/project-management-concept-with-gantt-chart.jpg?s=612x612&w=0&k=20&c=cyH6eJgMjZPuhYwCp1mc334Y3EOngkPAibyBBokJ7To="
                alt="Task Management"
                style={{
                  width: "100%",
                  height: "220px",
                  objectFit: "cover",
                  transition: "transform 0.6s ease",
                  display: "block"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              />
              <div style={{
                position: "absolute",
                bottom: "0",
                left: "0",
                right: "0",
                background: "linear-gradient(to top, rgba(102, 126, 234, 0.85), transparent)",
                padding: "20px",
                color: "white"
              }}>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "8px"
                }}>
                  <div style={{
                    width: "24px",
                    height: "24px",
                    background: "rgba(255, 255, 255, 0.2)",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    ⚡
                  </div>
                  <span style={{ fontWeight: "600", fontSize: "16px" }}>
                    Boost Your Productivity
                  </span>
                </div>
                <p style={{
                  fontSize: "14px",
                  opacity: "0.9",
                  margin: "0",
                  lineHeight: "1.5"
                }}>
                  Join thousands of teams managing tasks efficiently
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-right-panel">
          <div className="auth-form-container">
            <div className="form-header">
              <h2 className="form-title">Welcome Back</h2>
              <p className="form-subtitle">Sign in to continue</p>
            </div>

            <form onSubmit={handleLogin} className="auth-form">
              {/* Email Input */}
              <div className="form-group">
                <div 
                  className="input-group"
                  style={{
                    position: "relative",
                    marginBottom: "25px"
                  }}
                >
                  {/* Base layer */}
                  <div 
                    style={{
                      position: "absolute",
                      top: "0",
                      left: "0",
                      right: "0",
                      bottom: "0",
                      background: "#667EEA",
                      borderRadius: "12px",
                      opacity: "0.1",
                      transform: "translateY(4px)",
                      zIndex: "1"
                    }}
                  />
                  
                  {/* Middle layer */}
                  <div 
                    style={{
                      position: "absolute",
                      top: "0",
                      left: "0",
                      right: "0",
                      bottom: "0",
                      background: "#667EEA",
                      borderRadius: "10px",
                      opacity: "0.15",
                      transform: "translateY(2px)",
                      zIndex: "2"
                    }}
                  />
                  
                  {/* Main container */}
                  <div 
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      background: "white",
                      borderRadius: "8px",
                      padding: "16px 20px",
                      border: focusedInput === 'email' ? "2px solid #667EEA" : "1px solid #E2E8F0",
                      boxShadow: focusedInput === 'email' 
                        ? "0 0 0 4px rgba(102, 126, 234, 0.1), 0 4px 12px rgba(102, 126, 234, 0.15)"
                        : "0 4px 6px rgba(0, 0, 0, 0.05)",
                      transition: "all 0.3s ease",
                      zIndex: "3"
                    }}
                  >
                    <span 
                      className="input-icon"
                      style={{
                        fontSize: "20px",
                        marginRight: "12px",
                        opacity: "0.7",
                        transition: "all 0.3s ease"
                      }}
                    >
                      <Mail size={16} />
                    </span>
                    <input
                      type="email"
                      placeholder="Email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocusedInput('email')}
                      onBlur={() => setFocusedInput(null)}
                      required
                      className="form-input"
                      style={{
                        border: "none",
                        outline: "none",
                        width: "100%",
                        fontSize: "16px",
                        color: "#2D3748",
                        background: "transparent"
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Password Input */}
              <div className="form-group">
                <div 
                  className="input-group"
                  style={{
                    position: "relative",
                    marginBottom: "25px"
                  }}
                >
                  {/* Base layer */}
                  <div 
                    style={{
                      position: "absolute",
                      top: "0",
                      left: "0",
                      right: "0",
                      bottom: "0",
                      background: "#667EEA",
                      borderRadius: "12px",
                      opacity: "0.1",
                      transform: "translateY(4px)",
                      zIndex: "1"
                    }}
                  />
                  
                  {/* Middle layer */}
                  <div 
                    style={{
                      position: "absolute",
                      top: "0",
                      left: "0",
                      right: "0",
                      bottom: "0",
                      background: "#667EEA",
                      borderRadius: "10px",
                      opacity: "0.15",
                      transform: "translateY(2px)",
                      zIndex: "2"
                    }}
                  />
                  
                  {/* Main container */}
                  <div 
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      background: "white",
                      borderRadius: "8px",
                      padding: "16px 20px",
                      border: focusedInput === 'password' ? "2px solid #667EEA" : "1px solid #E2E8F0",
                      boxShadow: focusedInput === 'password' 
                        ? "0 0 0 4px rgba(102, 126, 234, 0.1), 0 4px 12px rgba(102, 126, 234, 0.15)"
                        : "0 4px 6px rgba(0, 0, 0, 0.05)",
                      transition: "all 0.3s ease",
                      zIndex: "3"
                    }}
                  >
                    <span 
                      className="input-icon"
                      style={{
                        fontSize: "20px",
                        marginRight: "12px",
                        opacity: "0.7",
                        transition: "all 0.3s ease"
                      }}
                    >
                      <Lock size={16} />
                    </span>
                    <input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedInput('password')}
                      onBlur={() => setFocusedInput(null)}
                      required
                      className="form-input"
                      style={{
                        border: "none",
                        outline: "none",
                        width: "100%",
                        fontSize: "16px",
                        color: "#2D3748",
                        background: "transparent"
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="form-options">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="checkmark"></span>
                  <span className="checkbox-label">Remember me</span>
                </label>
                <a href="/forgot-password" className="forgot-link"></a>
              </div>

              <button 
                type="submit" 
                className=""
                style={{
                  position: "relative",
                  overflow: "hidden",
                  marginTop: "10px",
                  width: "100%"
                }}
                disabled={loading}
              >
                {/* Button shadow layer */}
                <div 
                  style={{
                    position: "absolute",
                    top: "0",
                    left: "0",
                    right: "0",
                    bottom: "0",
                    background: "#4F46E5",
                    borderRadius: "8px",
                    transform: "translateY(4px)",
                    opacity: "0.2",
                    zIndex: "1"
                  }}
                />
                
                {/* Button main layer */}
                <div
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    padding: "16px 32px",
                    background: loading 
                      ? "linear-gradient(135deg, #93C5FD 0%, #C4B5FD 100%)" 
                      : "linear-gradient(135deg, #667EEA 0%, #764BA2 100%)",
                    borderRadius: "8px",
                    border: "none",
                    color: "white",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: loading ? "not-allowed" : "pointer",
                    transition: "all 0.3s ease",
                    zIndex: "2"
                  }}
                >
                  {loading ? (
                    <>
                      <div style={{
                        width: "20px",
                        height: "20px",
                        borderTop: "2px solid white",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite"
                      }} />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span className="btn-text1">Sign In</span>
                      <span className="btn-arrow">→</span>
                    </>
                  )}
                </div>
              </button>

              <p className="auth-switch">
                New to TaskFlow?{" "}
                <a href="/register" className="switch-link">Create account</a>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;