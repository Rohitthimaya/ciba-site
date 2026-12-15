import CibaLaunchPage from "@/components/CibaLaunchPage";
import { BUSINESS_MIXER } from "@/lib/cibaLaunch";

export const metadata = { title: BUSINESS_MIXER.title, description: BUSINESS_MIXER.lead };

export default function BusinessMixerPage() {
  return <CibaLaunchPage entry={BUSINESS_MIXER} />;
}
