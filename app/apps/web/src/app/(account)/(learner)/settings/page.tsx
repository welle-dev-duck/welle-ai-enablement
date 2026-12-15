import { requireLearner } from "@/features/courses/server";
import { signInUrl } from "@/lib/course-hosts";
import { AccountForm } from "@/features/settings/client/components/account-form";

export default async function LearnerAccount() {
  const { user } = await requireLearner("/settings");
  return (
    <AccountForm
      learner
      email={user.email}
      reauthenticate={signInUrl("/settings") + "&reauth=1"}
    />
  );
}
