import React from 'react';

const ProjectProgress: React.FC = () => {
  const containerStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '20px',
    border: '1px solid #e5e7eb',
    width: '90%',
    maxWidth: '350px',
    height: '320px', // Increased container height
    margin: '0 auto',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '15px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '20px',
    textAlign: 'center',
  };

  const chartContainerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '16px',
    width: '100%',
    height: '200px', // Fixed chart container height
  };

  const arcContainerStyle: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    height: '160px', // Increased arc container height
    overflow: 'visible',
    marginBottom: '10px',
  };

  const centerTextStyle: React.CSSProperties = {
    position: 'absolute',
    top: '75%', // Adjusted position
    left: '50%',
    transform: 'translate(-50%, -50%)',
    textAlign: 'center',
    zIndex: 10,
    background: 'white',
    padding: '8px 16px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  };

  const legendContainerStyle: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '16px',
    marginTop: '10px', // Reduced margin
  };

  const legendItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#6b7280',
    minWidth: '100px',
  };

  const percentageStyle: React.CSSProperties = {
    fontSize: '26px',
    fontWeight: '700',
    color: '#166534',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '11px',
    color: '#6b7280',
    marginTop: '2px',
  };

  const legendDotStyle = (color: string): React.CSSProperties => ({
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    backgroundColor: color,
    flexShrink: 0,
    border: color === '#ffffff' ? '2px solid #e5e7eb' : 'none',
  });

  // Arc chart configuration - increased size
  const width = 280; // Increased width
  const height = 160; // Increased height for larger arc
  const strokeWidth = 28; // Thicker stroke
  const radius = 110; // Increased radius
  const centerX = width / 2;
  const centerY = height;
  
  // Start at -180 degrees (left) and end at 0 degrees (right) for half circle
  const startAngle = -180;
  const endAngle = 0;
  
  // Convert degrees to radians
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;
  
  // Enhanced arc path function with curved edges at both ends
  const getArcPath = (
    innerRadius: number, 
    outerRadius: number, 
    startAngleRad: number, 
    endAngleRad: number,
    roundStart: boolean = true,
    roundEnd: boolean = true
  ) => {
    // Calculate the actual start and end points for the main arc
    const actualStartRad = startAngleRad;
    const actualEndRad = endAngleRad;
    
    // Outer arc points
    const outerStartX = centerX + outerRadius * Math.cos(actualStartRad);
    const outerStartY = centerY + outerRadius * Math.sin(actualStartRad);
    const outerEndX = centerX + outerRadius * Math.cos(actualEndRad);
    const outerEndY = centerY + outerRadius * Math.sin(actualEndRad);
    
    // Inner arc points
    const innerStartX = centerX + innerRadius * Math.cos(actualStartRad);
    const innerStartY = centerY + innerRadius * Math.sin(actualStartRad);
    const innerEndX = centerX + innerRadius * Math.cos(actualEndRad);
    const innerEndY = centerY + innerRadius * Math.sin(actualEndRad);
    
    const largeArcFlag = actualEndRad - actualStartRad <= Math.PI ? 0 : 1;
    
    
    if (roundStart && roundEnd) {
      // Path with rounded start and end
      return `
        M ${centerX + innerRadius * Math.cos(actualStartRad)} ${centerY + innerRadius * Math.sin(actualStartRad)}
        A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${centerX + innerRadius * Math.cos(actualEndRad)} ${centerY + innerRadius * Math.sin(actualEndRad)}
        L ${centerX + outerRadius * Math.cos(actualEndRad)} ${centerY + outerRadius * Math.sin(actualEndRad)}
        A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${centerX + outerRadius * Math.cos(actualStartRad)} ${centerY + outerRadius * Math.sin(actualStartRad)}
        Z
      `;
    } else if (roundStart) {
      // Path with only start rounded
      return `
        M ${innerStartX} ${innerStartY}
        A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${innerEndX} ${innerEndY}
        L ${outerEndX} ${outerEndY}
        A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${outerStartX} ${outerStartY}
        Z
      `;
    } else if (roundEnd) {
      // Path with only end rounded
      return `
        M ${innerStartX} ${innerStartY}
        L ${outerStartX} ${outerStartY}
        A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${outerEndX} ${outerEndY}
        L ${innerEndX} ${innerEndY}
        A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStartX} ${innerStartY}
        Z
      `;
    } else {
      // Straight edges
      return `
        M ${innerStartX} ${innerStartY}
        L ${outerStartX} ${outerStartY}
        A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${outerEndX} ${outerEndY}
        L ${innerEndX} ${innerEndY}
        A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStartX} ${innerStartY}
        Z
      `;
    }
  };

  // Calculate angles for each segment
  const completedPercentage = 41; // Completed projects
  const inProgressPercentage = 35; // In progress projects
  
  const completedAngle = (completedPercentage / 100) * 180;
  const inProgressAngle = (inProgressPercentage / 100) * 180;
  
  const completedStartAngle = -180;
  const completedEndAngle = completedStartAngle + completedAngle;
  
  const inProgressStartAngle = completedEndAngle;
  const inProgressEndAngle = inProgressStartAngle + inProgressAngle;
  
  const pendingStartAngle = inProgressEndAngle;
  const pendingEndAngle = 0;

  // Convert to radians
  const completedStartRad = (completedStartAngle * Math.PI) / 180;
  const completedEndRad = (completedEndAngle * Math.PI) / 180;
  const inProgressStartRad = (inProgressStartAngle * Math.PI) / 180;
  const inProgressEndRad = (inProgressEndAngle * Math.PI) / 180;
  const pendingStartRad = (pendingStartAngle * Math.PI) / 180;
  const pendingEndRad = (pendingEndAngle * Math.PI) / 180;

  // Cross-hatch pattern for pending
  const crossHatchPattern = `
    <pattern id="crossHatch" patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="12" stroke="#d1d5db" strokeWidth="1.5" />
      <line x1="6" y1="0" x2="6" y2="12" stroke="#d1d5db" strokeWidth="1.5" />
    </pattern>
  `;

  // Shadow filter for depth
  const shadowFilter = `
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.1)" />
    </filter>
  `;

  return (
    <div style={containerStyle}>
      <div style={titleStyle}>Project Progress</div>
      
      <div style={chartContainerStyle}>
        <div style={arcContainerStyle}>
          <svg width={width} height={height} style={{ overflow: 'visible', marginLeft: 'auto', marginRight: 'auto', display: 'block' }}>
            <defs dangerouslySetInnerHTML={{ __html: crossHatchPattern + shadowFilter }} />
            
            {/* Background arc (full half-circle) - subtle gray */}
            <path
              d={getArcPath(radius - strokeWidth, radius, startRad, endRad, true, true)}
              fill="#f3f4f6"
              stroke="#e5e7eb"
              strokeWidth="0.5"
              opacity="0.5"
            />
            
            {/* Completed segment - Green with rounded start and end */}
            <path
              d={getArcPath(radius - strokeWidth, radius, completedStartRad, completedEndRad, true, true)}
              fill="#166534"
              stroke="#14532d"
              strokeWidth="0.5"
              filter="url(#shadow)"
            />
            
            {/* In Progress segment - Dark Green with rounded start and end */}
            <path
              d={getArcPath(radius - strokeWidth, radius, inProgressStartRad, inProgressEndRad, true, true)}
              fill="#15803d"
              stroke="#14532d"
              strokeWidth="0.5"
            />
            
            {/* Pending segment - Cross-hatched with rounded start and end */}
            <path
              d={getArcPath(radius - strokeWidth, radius, pendingStartRad, pendingEndRad, true, true)}
              fill="url(#crossHatch)"
              stroke="#d1d5db"
              strokeWidth="0.5"
            />
            
            {/* Center guideline */}
            <line
              x1={centerX - radius}
              y1={centerY}
              x2={centerX + radius}
              y2={centerY}
              stroke="#e5e7eb"
              strokeWidth="0.5"
              strokeDasharray="2,2"
              opacity="0.7"
            />
          </svg>
          
          <div style={centerTextStyle}>
            <div style={percentageStyle}>{completedPercentage}%</div>
            <div style={labelStyle}>Completed</div>
          </div>
        </div>
      </div>
      
      <div style={legendContainerStyle}>
        <div style={legendItemStyle}>
          <div style={legendDotStyle('#166534')} />
          <span>Completed </span>
        </div>
        <div style={legendItemStyle}>
          <div style={legendDotStyle('#15803d')} />
          <span>In Progress </span>
        </div>
        <div style={legendItemStyle}>
          <div style={{ 
            ...legendDotStyle('#ffffff'), 
            border: '2px solid #e5e7eb', 
            backgroundImage: 'linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 75%, #f3f4f6 75%, #f3f4f6), linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 75%, #f3f4f6 75%, #f3f4f6)', 
            backgroundSize: '10px 10px', 
            backgroundPosition: '0 0, 5px 5px' 
          }} />
          <span>Pending </span>
        </div>
      </div>
    </div>
  );
};

export default ProjectProgress;