import React, { useState, useEffect } from "react";
import api from "../services/api";
import { API_ENDPOINTS } from "../config/api";
import Loader from "./Loader";
import "../styles/auth.scss";
import { useNavigate } from "react-router-dom";
import { 
  User, Mail, Lock, Check, Users, Clock, Star, Shield,
  AlertCircle, CheckCircle, TrendingUp, Zap
} from "lucide-react";

// Import images
const REGISTER_IMAGE = "https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";

// Page Loader Component
const PageLoader: React.FC = () => {
  return (
    <div className="page-loader-overlay">
      <div className="page-loader">
        <div className="loader">
          <div className="loader-inner"></div>
        </div>
      </div>
    </div>
  );
};

const Register: React.FC = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  // Simulate page loading on refresh
  useEffect(() => {
    const timer = setTimeout(() => {
      setPageLoading(false);
    }, 2000); // Show loader for 2 seconds on page load

    return () => clearTimeout(timer);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = "Invalid email format";
    if (!form.password) newErrors.password = "Password is required";
    else if (form.password.length < 8) newErrors.password = "At least 8 characters";
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = "Passwords don't match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (!validateForm()) return;

  setLoading(true);

  try {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Remove confirmPassword from the data sent to backend
    const submitData = {
      name: form.name,
      email: form.email,
      password: form.password
    };
    
    const res = await api.post(API_ENDPOINTS.REGISTER, submitData);
    
    alert("Account created! Welcome to TaskFlow.");
    navigate("/login");
  } catch (err: any) {
    console.error("Registration error:", err);
    
    // Handle 422 validation errors specifically
    if (err.response?.status === 422) {
      const validationErrors = err.response?.data?.detail || [];
      let errorMessage = "Validation failed";
      
      // Extract validation error messages
      if (Array.isArray(validationErrors)) {
        errorMessage = validationErrors.map((error: any) => 
          `${error.loc ? error.loc.join('.') + ': ' : ''}${error.msg}`
        ).join(', ');
      } else if (typeof validationErrors === 'string') {
        errorMessage = validationErrors;
      }
      
      alert(`Validation Error: ${errorMessage}`);
      
      // Set field-specific errors if possible
      const newErrors: Record<string, string> = {};
      if (Array.isArray(validationErrors)) {
        validationErrors.forEach((error: any) => {
          if (error.loc && error.loc.includes('email')) {
            newErrors.email = error.msg;
          } else if (error.loc && error.loc.includes('name')) {
            newErrors.name = error.msg;
          } else if (error.loc && error.loc.includes('password')) {
            newErrors.password = error.msg;
          }
        });
        if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors);
        }
      }
    } else {
      // Handle other errors
      const errorMsg = err.response?.data?.detail || err.message || "Registration failed";
      const errorString = String(errorMsg);
      
      alert(errorString);
      
      if (errorString.toLowerCase().includes("email")) {
        setErrors({ email: errorString });
      }
    }
  } finally {
    setLoading(true);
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
        {/* Left Panel */}
        <div className="auth-left-panel">
          <div className="panel-overlay"></div>
          <div 
            className="panel-image"
            style={{ backgroundImage: `url(${REGISTER_IMAGE})` }}
          ></div>
          <div className="panel-content">
            <div className="logo">
              <div className="logo-icon">
                <TrendingUp size={24} />
              </div>
              <h1 className="logo-text">TaskFlow</h1>
            </div>
            
            <p className="panel-tagline">Organize your work, achieve your goals</p>
            
            {/* Image Display */}
            <div className="image-display">
              <img
                src="https://media.istockphoto.com/id/1279502184/photo/project-management-concept-with-gantt-chart.jpg?s=612x612&w=0&k=20&c=cyH6eJgMjZPuhYwCp1mc334Y3EOngkPAibyBBokJ7To="
                alt="Task Management"
                className="feature-image"
              />
              <div className="image-overlay">
                <Shield size={20} />
                <span>Secure & Reliable Platform</span>
              </div>
            </div>
            
            <div className="quote">
              <CheckCircle size={16} />
              <span>"The best task management tool I've used. Productivity increased by 40%!"</span>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="auth-right-panel">
          <div className="auth-form-container">
            <div className="form-header">
              <h2 className="form-title">Create Account</h2>
              <p className="form-subtitle">Join thousands of productive teams</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {/* Two Column Layout for Name and Email */}
              <div className="form-row">
                <div className="form-column">
                  <div className="form-group">
                    <label htmlFor="name">
                      <User size={16} />
                      Full Name
                    </label>
                    <div className={`input-wrapper ${errors.name ? 'error' : ''}`}>
                      <input
                        id="name"
                        name="name"
                        placeholder="John Doe"
                        value={form.name}
                        onChange={handleChange}
                        className="form-input"
                      />
                      {!errors.name && form.name && (
                        <Check size={16} className="input-check" />
                      )}
                      {errors.name && (
                        <AlertCircle size={16} className="input-error" />
                      )}
                    </div>
                    {errors.name && <span className="error-message">{errors.name}</span>}
                  </div>
                </div>

                <div className="form-column">
                  <div className="form-group">
                    <label htmlFor="email">
                      <Mail size={16} />
                      Email Address
                    </label>
                    <div className={`input-wrapper ${errors.email ? 'error' : ''}`}>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        value={form.email}
                        onChange={handleChange}
                        className="form-input"
                      />
                      {!errors.email && form.email && (
                        <Check size={16} className="input-check" />
                      )}
                      {errors.email && (
                        <AlertCircle size={16} className="input-error" />
                      )}
                    </div>
                    {errors.email && <span className="error-message">{errors.email}</span>}
                  </div>
                </div>
              </div>

              {/* Two Column Layout for Passwords */}
              <div className="form-row">
                <div className="form-column">
                  <div className="form-group">
                    <label htmlFor="password">
                      <Lock size={16} />
                      Password
                    </label>
                    <div className={`input-wrapper ${errors.password ? 'error' : ''}`}>
                      <input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={handleChange}
                        className="form-input"
                      />
                      {errors.password && (
                        <AlertCircle size={16} className="input-error" />
                      )}
                    </div>
                    {errors.password && <span className="error-message">{errors.password}</span>}
                  </div>
                </div>

                <div className="form-column">
                  <div className="form-group">
                    <label htmlFor="confirmPassword">
                      <Check size={16} />
                      Confirm Password
                    </label>
                    <div className={`input-wrapper ${errors.confirmPassword ? 'error' : ''}`}>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        className="form-input"
                      />
                      {!errors.confirmPassword && form.confirmPassword && form.password === form.confirmPassword && (
                        <Check size={16} className="input-check" />
                      )}
                      {errors.confirmPassword && (
                        <AlertCircle size={16} className="input-error" />
                      )}
                    </div>
                    {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                  </div>
                </div>
              </div>

              {/* Password Requirements */}
              <div className="password-requirements">
                <h4>Password must contain:</h4>
                <ul>
                  <li className={form.password.length >= 8 ? 'valid' : ''}>
                    <Check size={12} />
                    At least 8 characters
                  </li>
                  <li className={/(?=.*[A-Z])/.test(form.password) ? 'valid' : ''}>
                    <Check size={12} />
                    One uppercase letter
                  </li>
                  <li className={/(?=.*\d)/.test(form.password) ? 'valid' : ''}>
                    <Check size={12} />
                    One number
                  </li>
                </ul>
              </div>

              <div className="form-checkbox">
                <label className="checkbox-container">
                  <input type="checkbox" required />
                  <span className="checkmark"></span>
                  <span className="checkbox-label">
                    I agree to the <a href="/terms" className="terms-link">Terms of Service</a> and <a href="/privacy" className="terms-link">Privacy Policy</a>
                  </span>
                </label>
              </div>

              <button type="submit" className="submit-btn register-btn">
                <span className="btn-text">Create Account</span>
                <span className="btn-arrow">→</span>
              </button>

              <div className="divider">
                <span>Already have an account?</span>
              </div>

              <div className="auth-switch">
                <a href="/login" className="switch-link">
                  Sign in to TaskFlow
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;