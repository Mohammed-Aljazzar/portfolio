import { connection } from "next/server";
import { initialData } from "@/lib/initialData";
import {
  isProfileDatabaseConfigured,
  readSettings,
} from "@/lib/profile/profileStore";
import TrainingPageClient from "./TrainingPageClient";

type TrainingData = {
  trainingOverview: any;
  trainingPartners: any[];
  trainingPrograms: any[];
  workshops: any[];
};

const fallbackTrainingData: TrainingData = {
  trainingOverview: initialData.trainingOverview,
  trainingPartners: initialData.trainingPartners,
  trainingPrograms: initialData.trainingPrograms,
  workshops: initialData.workshops,
};

/**
 * Dashboard changes are stored in Neon. Read them during the server render so
 * a refresh never paints the build-time fallback before client JavaScript runs.
 */
async function getTrainingData(): Promise<TrainingData> {
  if (!isProfileDatabaseConfigured()) return fallbackTrainingData;

  try {
    const saved = await readSettings<unknown>("training");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      return fallbackTrainingData;
    }

    const data = saved as Partial<TrainingData>;
    return {
      trainingOverview: data.trainingOverview ?? fallbackTrainingData.trainingOverview,
      trainingPartners: Array.isArray(data.trainingPartners)
        ? data.trainingPartners
        : fallbackTrainingData.trainingPartners,
      trainingPrograms: Array.isArray(data.trainingPrograms)
        ? data.trainingPrograms
        : fallbackTrainingData.trainingPrograms,
      workshops: Array.isArray(data.workshops)
        ? data.workshops
        : fallbackTrainingData.workshops,
    };
  } catch (error) {
    console.error("Using fallback training data during server render:", error);
    return fallbackTrainingData;
  }
}

export default async function TrainingPage() {
  // The content is managed in the dashboard, so it must be read at request time.
  await connection();
  const initialTrainingData = await getTrainingData();

  return <TrainingPageClient initialTrainingData={initialTrainingData} />;
}
