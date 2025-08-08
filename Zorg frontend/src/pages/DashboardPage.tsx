import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import AdminDashboard from '@/components/dashboards/AdminDashboard';
import InternalHRDashboard from '@/components/dashboards/InternalHRDashboard';
import ExternalHRDashboard from '@/components/dashboards/ExternalHRDashboard';
import CandidateDashboard from '@/components/dashboards/CandidateDashboard';

const DashboardPage: React.FC = () => {
	const userRole = useSelector((state: RootState) => state.auth.role.name);

	const renderDashboard = () => {
		switch (userRole) {
			case 'ADMIN':
				return <AdminDashboard />;
			case 'INTERNAL_HR':
				return <InternalHRDashboard />;
			case 'EXTERNAL_HR':
				return <ExternalHRDashboard />;
			case 'CANDIDATE':
				return <CandidateDashboard />;
			default:
				return <div>Invalid role</div>;
		}
	};

	return renderDashboard();
};

export default DashboardPage;
