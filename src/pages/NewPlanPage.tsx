import { Link, useNavigate } from 'react-router';
import { PlanForm } from '../components/PlanForm';
import { PageTitle } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { postPlan } from '../services/data';

export const NewPlanPage = () => {
  const user = useUser();
  const name = useProfiles().get(user.email)?.name ?? user.displayName;
  const navigate = useNavigate();

  return (
    <>
      <PageTitle title="Start a plan" />
      <p className="-mt-2 text-ink-2">
        Anything you’d like company for over break. Going somewhere far and need a ride?{' '}
        <Link to="/rides" className="font-medium text-accent underline">
          Look at rides
        </Link>
        .
      </p>
      <PlanForm
        submitLabel="Post plan"
        errorText="Couldn’t post the plan. Check the fields and try again."
        onCancel={() => navigate('/')}
        onSubmit={async (plan) => {
          await postPlan({ ...plan, hostEmail: user.email, hostName: name });
          navigate('/', { state: { posted: plan.title } });
        }}
      />
    </>
  );
};
