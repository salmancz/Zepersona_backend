import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter as Router } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store/store';
import MainLayout from './layouts/MainLayout';
import AppRoutes from './Routes';

const App: React.FC = () => {
	return (
		<GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID}>
			<Provider store={store}>
				<PersistGate loading={null} persistor={persistor}>
					<Router>
						<MainLayout>
							<AppRoutes />
						</MainLayout>
					</Router>
				</PersistGate>
			</Provider>
		</GoogleOAuthProvider>
	);
};

export default App;
