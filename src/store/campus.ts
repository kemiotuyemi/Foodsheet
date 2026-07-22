import { create } from "zustand";

interface Campus {
  id: string;
  name: string;
  city: string;
  state: string;
  isActive?: boolean;
}

interface CampusStore {
  campus: Campus | null;
  setCampus: (campus: Campus | null) => void;
}

function loadCampus(): Campus | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("foodsheet-campus");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export const useCampusStore = create<CampusStore>((set) => ({
  campus: loadCampus(),
  setCampus: (campus) => {
    if (typeof window !== "undefined") {
      if (campus) {
        localStorage.setItem("foodsheet-campus", JSON.stringify(campus));
      } else {
        localStorage.removeItem("foodsheet-campus");
      }
    }
    set({ campus });
  },
}));
