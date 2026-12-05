import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { buttonClass, ErrorNote } from './components/ui';
import { useAuth, useUser } from './hooks/auth';
import { ProfilesContext, useProfilesListener } from './hooks/live';
import { EditPlanPage } from './pages/EditPlanPage';
import { NewPlanPage } from './pages/NewPlanPage';
import { PeoplePage } from './pages/PeoplePage';
import { PlansPage } from './pages/PlansPage';
import { PostTripPage } from './pages/PostTripPage';
import { ProfilePage, ProfileSetupPage } from './pages/ProfilePage';
import { RidesPage } from './pages/RidesPage';
import { SetupPage, SignInPage } from './pages/SignInPage';
import { isConfigured } from './services/firebase';

const NotFound = () => (
  <div className="flex flex-col items-start gap-3">
    <p className="text-lg font-medium">This page doesn’t exist.</p>
    <Link to="/" className={buttonClass('secondary', true)}>
      Go to break plans
    </Link>
  </div>
);

/** Signed in: load everyone's profiles, and ask where you'll be over break before showing anything else. */
const SignedInApp = () => {
  const user = useUser();
  const profiles = useProfilesListener();
  if (profiles.status === 'loading') return <div aria-busy="true" className="min-h-screen" />;
  if (profiles.status === 'error') {
    return (
      <main className="mx-auto max-w-xl px-4 py-12">
        <ErrorNote />
      </main>
    );
  }

  return (
    <ProfilesContext value={profiles.data}>
      {!profiles.data.get(user.email)?.breakStatus ? (
        <ProfileSetupPage />
      ) : (
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<PlansPage />} />
              <Route path="/plans/new" element={<NewPlanPage />} />
              <Route path="/plans/:id/edit" element={<EditPlanPage />} />
              <Route path="/people" element={<PeoplePage />} />
              <Route path="/rides" element={<RidesPage />} />
              <Route path="/rides/new" element={<PostTripPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      )}
    </ProfilesContext>
  );
};

const App = () => {
  const { state } = useAuth();
  if (!isConfigured) return <SetupPage />;
  if (state.status === 'loading') return <div aria-busy="true" className="min-h-screen" />;
  if (state.status === 'signedOut') return <SignInPage error={state.error} />;
  return <SignedInApp />;
};

export default App;
