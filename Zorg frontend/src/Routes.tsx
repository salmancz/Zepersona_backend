import React from 'react';
import { Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import LandingPage from './pages/LandingPage';
import ProtectedRoute from './components/ProtectedRoute';
import NotAuthorized from './components/ui/NotAuthorized';
import NotFound from './components/ui/NotFound';
import useScrollToTop from './utils/useScrollToTop';
import ForgetPasswordPage from './pages/ForgetPasswordPage';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsandConditions from './pages/TermsandConditions';
import RegisterPage from './pages/RegisterPage';
import PersonalDetailsPage from './pages/PersonalDetailsPage';
import ExternalHrDetailsPage from './pages/ExternalHrDetailsPage';
import PersonaPage from './pages/PersonaPage';
import PublicPersonaPage from './pages/PublicPersonaPage';
import TestPage from './pages/TestPage';
import TestDetailsPage from './pages/TestDetailsPage';
import PhasedTestsPage from './pages/PhasedTestsPage';
import BreakTimer from './components/BreakTimer';
import TestsPage from './pages/TestsPage';
import CandidateDetailsPage from './pages/CandidateDetailsPage';
import ChatPage from './pages/ChatsPage';
import QuestionCategoriesPage from './pages/QuestionCategoriesPage';
import QuestionsListPage from './pages/QuestionsListPage';
import AddQuestionsPage from './pages/AddQuestionsPage';
import EditQuestionPage from './pages/EditQuestionPage';
import CategoryTestPage from './pages/CategoryTestPage';
import ProfileDetailsRedirect from './components/ProfileDetailsRedirect';
export type Role = 'ADMIN' | 'INTERNAL_HR' | 'EXTERNAL_HR' | 'CANDIDATE';

interface RouteConfig {
	route: string;
	component: React.ReactNode;
	roles?: Role[];
	childrens?: RouteConfig[];
}

export const routes: RouteConfig[] = [
	{
		route: '/',
		component: <LandingPage />,
	},
	{
		route: '/login',
		component: <LoginPage />,
	},
	{
		route: '/register',
		component: <RegisterPage />,
	},
	{
		route: '/login/forget-password',
		component: <ForgetPasswordPage />,
	},
	{
		route: '/profile/setup',
		component: <ProfileDetailsRedirect />,
		roles: ['EXTERNAL_HR', 'CANDIDATE'],
	},
	{
		route: '/profile/personal-details',
		component: <PersonalDetailsPage />,
		roles: ['CANDIDATE'],
	},
	{
		route: '/profile/external-hr-details',
		component: <ExternalHrDetailsPage />,
		roles: ['EXTERNAL_HR'],
	},
	{
		route: '/persona',
		component: <PersonaPage />,
		roles: ['EXTERNAL_HR', 'CANDIDATE'],
	},
	{
		route: '/persona/:id',
		component: <PublicPersonaPage />,
	},
	{
		route: '/dashboard',
		component: <DashboardPage />,
		roles: ['ADMIN', 'INTERNAL_HR', 'EXTERNAL_HR', 'CANDIDATE'],
	},
	{
		route: '/employees',
		component: <EmployeesPage />,
		roles: ['ADMIN'],
	},
	{
		route: '/candidate-details',
		component: <CandidateDetailsPage />,
		roles: ['ADMIN'],
	},
	{
		route: '/not-authorized',
		component: <NotAuthorized />,
	},
	{
		route: '/privacy-policy',
		component: <PrivacyPolicy />,
	},
	{
		route: '/terms-and-conditions',
		component: <TermsandConditions />,
	},
	{
		route: '/phasedtests',
		component: <PhasedTestsPage />,
		roles: ['CANDIDATE'],
	},
	{
		route: '/tests',
		component: <TestsPage />,
		roles: ['CANDIDATE'],
	},
	{
		route: '/break',
		component: <BreakTimer />,
		roles: ['CANDIDATE'],
	},
	{
		route: '/test/:testType',
		component: <TestPage />,
		roles: ['CANDIDATE'],
	},
	{
		route: '/category-test/:categoryId',
		component: <CategoryTestPage />,
		roles: ['CANDIDATE'],
	},
	{
		route: '/test-details/:testType',
		component: <TestDetailsPage />,
		roles: ['CANDIDATE'],
	},
	{
		route: '/questionCategories',
		component: <QuestionCategoriesPage />,
		roles: ['INTERNAL_HR'],
	},
	{
		route: '/questions/:categoryId',
		component: <QuestionsListPage />,
		roles: ['INTERNAL_HR'],
	},
	{
		route: '/questions/:categoryId/add',
		component: <AddQuestionsPage />,
		roles: ['INTERNAL_HR'],
	},
	{
		route: '/questions/:categoryId/edit/:questionId',
		component: <EditQuestionPage />,
		roles: ['INTERNAL_HR'],
	},
	{
		route: '/chats',
		component: <ChatPage />,
		roles: ['EXTERNAL_HR', 'INTERNAL_HR'],
	},
	{
		route: '*',
		component: <NotFound />,
	},
];

const renderRoutes = (routesArray: RouteConfig[]) => {
	return routesArray.map((routeObj, index) => {
		if (routeObj.roles) {
			return (
				<Route
					key={index}
					path={routeObj.route}
					element={
						<ProtectedRoute allowedRoles={routeObj.roles}>
							{routeObj.component}
						</ProtectedRoute>
					}
				/>
			);
		}
		if (routeObj.childrens) {
			return (
				<Route
					key={index}
					path={routeObj.route}
					element={<Routes>{renderRoutes(routeObj.childrens)}</Routes>}
				/>
			);
		}
		return (
			<Route key={index} path={routeObj.route} element={routeObj.component} />
		);
	});
};

const AppRoutes: React.FC = () => {
	useScrollToTop();
	return <Routes>{renderRoutes(routes)}</Routes>;
};

export default AppRoutes;
