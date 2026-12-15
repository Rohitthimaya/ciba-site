import CibaLaunchPage from "@/components/CibaLaunchPage";
import { MASTER_CLASSES } from "@/lib/cibaLaunch";

export const metadata = { title: MASTER_CLASSES.title, description: MASTER_CLASSES.lead };

export default function MasterClassesPage() {
  return <CibaLaunchPage entry={MASTER_CLASSES} />;
}
