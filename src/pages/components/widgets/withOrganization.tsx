import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loader from '../../Loader';

interface WithOrganizationProps {
  organizationId: string;
}

const withOrganization = <P extends object>(
  WrappedComponent: React.ComponentType<P & WithOrganizationProps>
) => {
  return (props: P) => {
    const [organizationId, setOrganizationId] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
      const loadOrganization = () => {
        try {
          // Get organizations from localStorage (set during login)
          const organizationsStr = localStorage.getItem('organizations');
          const userId = localStorage.getItem('user_id');
          
          if (!organizationsStr || !userId) {
            navigate('/login');
            return;
          }

          const organizations = JSON.parse(organizationsStr);
          
          if (organizations && organizations.length > 0) {
            // Get the first organization's ID (or implement logic for multiple orgs)
            const orgId = organizations[0].organization_id || organizations[0].id;
            if (orgId) {
              setOrganizationId(orgId.toString());
            } else {
              // If no organization ID, redirect to create organization
              navigate('/organization');
            }
          } else {
            // User has no organizations, redirect to create one
            navigate('/organization');
          }
        } catch (error) {
          console.error('Error loading organization:', error);
          navigate('/login');
        } finally {
          setLoading(false);
        }
      };

      loadOrganization();
    }, [navigate]);

    if (loading) {
      return <Loader />;
    }

    if (!organizationId) {
      return null;
    }

    return <WrappedComponent {...props} organizationId={organizationId} />;
  };
};

export default withOrganization;