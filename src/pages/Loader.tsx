import React from "react";
import "../styles/Loader.scss";

const Loader: React.FC = () => {
  return (
    <div className="loader-overlay">
      <div className="loader-content">
        <div className="loader-logo">
          <div className="logo-circle">
            <div className="logo-inner"></div>
          </div>
          <div className="logo-text">TaskFlow</div>
        </div>
        <div className="loader-spinner">
          <div className="spinner-dot"></div>
          <div className="spinner-dot"></div>
          <div className="spinner-dot"></div>
          <div className="spinner-dot"></div>
        </div>
        <p className="loader-message">Preparing your workspace...</p>
      </div>
    </div>
  );
};

export default Loader;