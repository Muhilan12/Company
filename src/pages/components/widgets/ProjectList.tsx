import React from 'react';
import { Plus, Circle } from 'lucide-react';

const ProjectList: React.FC = () => {
  const containerStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e5e7eb',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1f2937',
  };

  const newButtonStyle: React.CSSProperties = {
    backgroundColor: 'transparent',
    color: '#166534',
    border: '1px solid #166534',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  };

  const projectItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '16px',
  };

  const iconContainerStyle = (color: string): React.CSSProperties => ({
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  });

  const projectInfoStyle: React.CSSProperties = {
    flex: 1,
  };

  const projectNameStyle: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '4px',
  };

  const dueDateStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#9ca3af',
  };

  const projects = [
    { name: 'Develop API Endpoints', date: 'Nov 26, 2024', color: '#dcfce7' },
    { name: 'Onboarding Flow', date: 'Nov 29, 2024', color: '#fef3c7' },
    { name: 'Build Dashboard', date: 'Nov 30, 2024', color: '#dbeafe' },
    { name: 'Optimize Page Load', date: 'Dec 5, 2024', color: '#fce7f3' },
    { name: 'Cross-Browser Testing', date: 'Dec 6, 2024', color: '#e0e7ff' },
  ];

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <span style={titleStyle}>Project</span>
        <button style={newButtonStyle}>
          <Plus size={14} />
          New
        </button>
      </div>
      {projects.map((project, index) => (
        <div key={index} style={projectItemStyle}>
          <div style={iconContainerStyle(project.color)}>
            <Circle size={16} color="#166534" />
          </div>
          <div style={projectInfoStyle}>
            <div style={projectNameStyle}>{project.name}</div>
            <div style={dueDateStyle}>Due date: {project.date}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProjectList;
