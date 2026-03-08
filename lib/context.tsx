"use client";

// ============================================================
// 腎機能指標ナビ — グローバル状態管理 (Context + useReducer)
// ============================================================

import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
} from "react";
import type { PatientInput, AssessmentResult, Purpose } from "./types";

// ---- State -----------------------------------------------

type AppState = {
  patientInput: PatientInput | null;
  assessmentResult: AssessmentResult | null;
  selectedPurpose: Purpose | null;
};

const initialState: AppState = {
  patientInput: null,
  assessmentResult: null,
  selectedPurpose: null,
};

// ---- Actions ---------------------------------------------

type AppAction =
  | { type: "SET_PATIENT_INPUT"; payload: PatientInput }
  | { type: "SET_ASSESSMENT_RESULT"; payload: AssessmentResult }
  | { type: "SET_PURPOSE"; payload: Purpose | null }
  | { type: "RESET" };

// ---- Reducer ---------------------------------------------

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_PATIENT_INPUT":
      return { ...state, patientInput: action.payload };
    case "SET_ASSESSMENT_RESULT":
      return { ...state, assessmentResult: action.payload };
    case "SET_PURPOSE":
      return { ...state, selectedPurpose: action.payload };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

// ---- Context ---------------------------------------------

const AppContext = createContext<
  | {
      state: AppState;
      dispatch: React.Dispatch<AppAction>;
    }
  | undefined
>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return ctx;
}
