import { requireLearner } from "@/features/courses/server";
import { ProfileForm } from "@/features/settings/client/components/profile-form";

export default async function LearnerProfile() {
  const { user } = await requireLearner("/profile");
  const [firstName = "", ...family] = (user.name ?? "").trim().split(/\s+/);
  return (
    <ProfileForm firstName={firstName} lastName={family.join(" ")} learner />
  );
}
