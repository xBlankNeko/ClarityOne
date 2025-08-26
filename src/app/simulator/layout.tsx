import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Simulator - ClarityOne",
  description: "Simulation and modeling tools",
};

export default function SimulatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}