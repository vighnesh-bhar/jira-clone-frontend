import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppRoutes from './routes/AppRoutes.jsx';
import { refreshAccessToken, performLogout } from './store/authSlice';
import { sdk } from './services/sdk';

function App() {
  const dispatch = useDispatch();
  const { expiresAt, refreshToken, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!refreshToken || !isAuthenticated) {
      return;
    }

    const now = Date.now();
    const refreshAt = expiresAt ? expiresAt - 60_000 : now;

    if (refreshAt <= now) {
      dispatch(refreshAccessToken());
      return;
    }

    const timer = setTimeout(() => {
      dispatch(refreshAccessToken());
    }, refreshAt - now);

    return () => clearTimeout(timer);
  }, [dispatch, expiresAt, refreshToken, isAuthenticated]);

  // When the SDK's own 401 interceptor fails to refresh (e.g. expired refresh
  // token, network error), it clears its session internally but leaves Redux
  // untouched, causing the app to silently serve mock data. Force a proper
  // logout so the user is redirected to the login page instead.
  useEffect(() => {
    const unsubscribe = sdk.auth.on((event) => {
      if (event.type === 'token_refresh_failed') {
        dispatch(performLogout());
      }
    });
    return unsubscribe;
  }, [dispatch]);

  return <AppRoutes />;
}

export default App;