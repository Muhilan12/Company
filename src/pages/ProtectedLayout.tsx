import React from "react";
import Layout from "./Layout";

interface ProtectedLayoutProps {
  component: React.ComponentType;
}

const ProtectedLayout: React.FC<ProtectedLayoutProps> = ({ component: Component }) => {
  return (
    <Layout>
      <Component />
    </Layout>
  );
};

export default ProtectedLayout;