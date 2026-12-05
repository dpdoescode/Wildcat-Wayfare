import { Link, useNavigate, useParams } from 'react-router';
import { PlanForm } from '../components/PlanForm';
import { buttonClass, ErrorNote, Loading, PageTitle } from '../components/ui';
import { useUser } from '../hooks/auth';
import { usePlans } from '../hooks/live';
import { updatePlan } from '../services/data';

const BackToPlans = ({ children }: { children: string }) => (
  <div className="flex flex-col items-start gap-3">
    <p className="text-lg font-medium">{children}</p>
    <Link to="/" className={buttonClass('secondary', true)}>
      Go to break plans
    </Link>
  </div>
);

/** The host changes a plan they posted. People who joined stay joined. */
export const EditPlanPage = () => {
  const user = useUser();
  const plans = usePlans();
  const navigate = useNavigate();
  const { id } = useParams();

  if (plans.status === 'loading') return <Loading />;
  if (plans.status === 'error') return <ErrorNote />;
  const plan = plans.data.find((p) => p.id === id);
  if (!plan || plan.hostEmail !== user.email) return <BackToPlans>You can only edit upcoming plans you host.</BackToPlans>;
  if (plan.cancelled) return <BackToPlans>This plan is cancelled, so it can’t be changed.</BackToPlans>;

  return (
    <>
      <PageTitle title="Edit plan" />
      <p className="-mt-2 text-ink-2">
        {plan.going.length
          ? `${plan.going.length} ${plan.going.length === 1 ? 'person is' : 'people are'} going. They’ll see the new details and an “Edited” tag on the plan. If you change the day or time, email the group too.`
          : 'Nobody has joined yet, so change whatever you like.'}
      </p>
      <PlanForm
        initial={plan}
        going={plan.going.length}
        submitLabel="Save changes"
        errorText="Couldn’t save your changes. Someone may have just joined; check how many can join and try again."
        onCancel={() => navigate('/')}
        onSubmit={async (edit) => {
          await updatePlan(plan.id, edit);
          navigate('/', { state: { edited: edit.title } });
        }}
      />
    </>
  );
};
