import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  BarChart3, 
  Users, 
  Settings, 
  HelpCircle, 
  LogOut,
  Menu,
  X,
  Building,
  UserCog
} from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

interface SidebarProps {
  activeItem?: string;
  onItemClick?: (item: string) => void;
  isCollapsed?: boolean;
}

const Sidebar = ({ activeItem = "Dashboard", onItemClick, isCollapsed = false }: SidebarProps) => {
  const [collapsed, setCollapsed] = useState(isCollapsed);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      setIsTablet(width <= 1024);
      if (width <= 768) {
        setCollapsed(true);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Determine active item based on current URL path
  const getActiveItemFromPath = () => {
    const path = location.pathname.toLowerCase();
    
    // Check each menu item's path
    if (path === '/' || path === '' || path.includes('/dashboard')) {
      return "Dashboard";
    } else if (path.includes('/organization')) {
      return "Organization";
    } else if (path.includes('/orgusers')) {
      return "Organization Users";
    } else if (path.includes('/task')) {
      return "Tasks";
    }
    
    // If no match, return the activeItem prop
    return activeItem;
  };

  const currentActiveItem = getActiveItemFromPath();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Building, label: "Organization", path: "/organization" },
    { icon: UserCog, label: "Organization Users", path: "/orgusers" },
    { icon: UserCog, label: "Tasks", path: "/task" },
  ];

  const handleClick = (label: string, path?: string) => {
    // Handle navigation if path is provided
    if (path) {
      navigate(path);
    }
    
    // Call the original onItemClick if provided
    if (onItemClick) {
      onItemClick(label);
    }
    
    // Collapse sidebar on mobile after click
    if (isMobile) {
      setCollapsed(true);
    }
  };

  const handleLogout = () => {
    // You can add logout logic here (clear tokens, etc.)
    console.log("Logging out...");
    
    // Navigate to login page
    navigate("/login");
    
    // Collapse sidebar on mobile after click
    if (isMobile) {
      setCollapsed(true);
    }
  };

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const containerStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    height: "100vh",
    position: "sticky" as const,
    top: 0,
    zIndex: 1000,
    padding: "8px 0",
  };

  const sidebarStyle = {
    width: collapsed ? (isMobile ? '68px' : '64px') : (isTablet ? '200px' : '220px'),
    minWidth: collapsed ? (isMobile ? '68px' : '64px') : (isTablet ? '200px' : '220px'),
    backgroundColor: "#e5e7eb",
    borderRight: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column" as const,
    height: "calc(100% - 16px)",
    borderRadius: "16px",
    margin: "8px",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    overflow: "hidden",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
  };

  const overlayStyle = {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 999,
    display: isMobile && !collapsed ? 'block' : 'none',
    backdropFilter: 'blur(2px)',
  };

  // Helper function to check if a menu item is active
  const isMenuItemActive = (path: string, label: string) => {
    const currentPath = location.pathname.toLowerCase();
    
    // For dashboard, check exact or root
    if (label === "Dashboard") {
      return currentPath === '/' || currentPath === '' || currentPath.includes('/dashboard');
    }
    
    // For other items, check if the current path contains the item's path
    return currentPath.includes(path.toLowerCase().replace('/', ''));
  };

  return (
    <>
      {isMobile && !collapsed && (
        <div style={overlayStyle} onClick={() => setCollapsed(true)} />
      )}
      
      <div style={containerStyle}>
        <aside style={sidebarStyle}>
          {/* Toggle Button */}
          <div style={{
            padding: collapsed ? "20px 12px" : "20px 16px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            justifyContent: collapsed ? "center" : "space-between",
          }}>
            {!collapsed && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flex: 1,
              }}>
                <div style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 10px rgba(102, 126, 234, 0.3)",
                }}>
                  <CheckSquare style={{
                    width: "20px",
                    height: "20px",
                    color: "#ffffff",
                  }} />
                </div>
                <span style={{
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#1e293b",
                  opacity: collapsed ? 0 : 1,
                  transition: "opacity 0.2s",
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}>
                  Donezo
                </span>
              </div>
            )}
            
            {collapsed && (
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 10px rgba(102, 126, 234, 0.3)",
              }}>
                <CheckSquare style={{
                  width: "20px",
                  height: "20px",
                  color: "#ffffff",
                }} />
              </div>
            )}
            
            <button
              onClick={toggleSidebar}
              style={{
                background: collapsed ? "#f1f5f9" : "transparent",
                border: "none",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: collapsed ? "#64748b" : "#94a3b8",
                transition: "all 0.2s",
                minWidth: "32px",
                minHeight: "32px",
                boxShadow: collapsed ? "0 2px 4px rgba(0,0,0,0.05)" : "none",
              }}
            >
              {collapsed ? <Menu size={18} /> : <X size={18} />}
            </button>
          </div>

          {/* Menu Section */}
          <div style={{ 
            padding: collapsed ? "0 10px" : "0 12px", 
            flex: 1,
            overflowY: "auto",
          }}>
            {!collapsed && (
              <p style={{
                fontSize: "10px",
                fontWeight: 600,
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: "10px",
                paddingLeft: collapsed ? "0" : "10px",
                textAlign: collapsed ? "center" : "left",
                opacity: collapsed ? 0 : 1,
                transition: "opacity 0.2s",
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}>
                Menu
              </p>
            )}
            
            <nav style={{ 
              display: "flex", 
              flexDirection: "column", 
              gap: "4px" 
            }}>
              {menuItems.map((item) => {
                const isActive = isMenuItemActive(item.path, item.label);
                return (
                  <button
                    key={item.label}
                    onClick={() => handleClick(item.label, item.path)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: collapsed ? "0" : "10px",
                      padding: collapsed ? "10px" : "10px 12px",
                      borderRadius: "10px",
                      border: "none",
                      cursor: "pointer",
                      width: "100%",
                      textAlign: collapsed ? "center" : "left",
                      justifyContent: collapsed ? "center" : "flex-start",
                      backgroundColor: isActive
                        ? "#f1f5f9"
                        : "transparent",
                      transition: "all 0.2s",
                      position: "relative",
                      backdropFilter: isActive ? "blur(4px)" : "none",
                    }}
                    title={collapsed ? item.label : ""}
                  >
                    <div style={{ position: "relative" }}>
                      <item.icon style={{
                        width: "18px",
                        height: "18px",
                        color: isActive
                          ? "#667eea"
                          : "#64748b",
                        strokeWidth: isActive ? "2.5" : "2",
                      }} />
                    </div>
                    
                    {!collapsed && (
                      <span style={{
                        fontSize: "13px",
                        fontWeight: isActive ? 600 : 500,
                        color: isActive
                          ? "#334155"
                          : "#64748b",
                        flex: 1,
                        opacity: collapsed ? 0 : 1,
                        transition: "opacity 0.2s",
                        whiteSpace: "nowrap",
                      }}>
                        {item.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Logout Button - Added at the bottom of the sidebar */}
            <div style={{ 
              marginTop: "300px", 
              paddingTop: "20px",
              borderTop: "1px solid #d1d5db",
              marginBottom: collapsed ? "10px" : "20px"
            }}>
              <button
                onClick={handleLogout}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: collapsed ? "0" : "10px",
                  padding: collapsed ? "10px" : "10px 12px",
                  borderRadius: "10px",
                  border: "none",
                  cursor: "pointer",
                  width: "100%",
                  textAlign: collapsed ? "center" : "left",
                  justifyContent: collapsed ? "center" : "flex-start",
                  backgroundColor: "#fee2e2",
                  transition: "all 0.2s",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
                title={collapsed ? "Logout" : ""}
              >
                <LogOut style={{
                  width: "18px",
                  height: "18px",
                  color: "#dc2626",
                  strokeWidth: "2",
                }} />
                
                {!collapsed && (
                  <span style={{
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#dc2626",
                    flex: 1,
                    opacity: collapsed ? 0 : 1,
                    transition: "opacity 0.2s",
                    whiteSpace: "nowrap",
                  }}>
                    Logout
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Toggle Button */}
          {isMobile && collapsed && (
            <div style={{
              padding: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderTop: "1px solid #e2e8f0",
            }}>
              <button
                onClick={toggleSidebar}
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  cursor: "pointer",
                  padding: "8px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#64748b",
                  width: "40px",
                  height: "40px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
                title="Expand Menu"
              >
                <Menu size={20} />
              </button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
};

export default Sidebar;