import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { buttonClass } from './components/ui';
import { useAuth } from './hooks/auth';
import { BudgetPage } from './pages/BudgetPage';
import { ComparePage } from './pages/ComparePage';
import { PostTripPage } from './pages/PostTripPage';
import { RidesPage } from './pages/RidesPage';
import { SetupPage, SignInPage } from './pages/SignInPage';
import { StayPage } from './pages/StayPage';
import { isConfigured } from './services/firebase';

const NotFound = () => (
  <div className="flex flex-col items-start gap-3">
    <p className="text-lg font-medium">This page doesn’t exist.</p>
    <Link to="/" className={buttonClass('secondary', true)}>
      Go to rides
    </Link>
  </div>
);

const App = () => {
  const { state } = useAuth();
  if (!isConfigured) return <SetupPage />;
  if (state.status === 'loading') return <div aria-busy="true" className="min-h-screen" />;
  if (state.status === 'signedOut') return <SignInPage error={state.error} />;

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<RidesPage />} />
          <Route path="/post" element={<PostTripPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/stay" element={<StayPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
};

export default App;
