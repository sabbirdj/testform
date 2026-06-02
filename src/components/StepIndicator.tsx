"use client";

import { useState } from "react";
import { Check } from "lucide-react";

interface Step {
  id: number;
  label: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="step-indicator">
      {steps.map((step, idx) => (
        <div key={step.id} className="flex items-center">
          <div
            className={`step-item ${
              currentStep === step.id
                ? "active"
                : currentStep > step.id
                ? "completed"
                : ""
            }`}
          >
            <div className="step-number">
              {currentStep > step.id ? <Check size={14} /> : step.id}
            </div>
            <span className="step-label">{step.label}</span>
          </div>
          {idx < steps.length - 1 && (
            <div
              className={`step-connector ${
                currentStep > step.id ? "completed" : ""
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}