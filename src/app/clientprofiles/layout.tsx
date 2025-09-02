import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile Settings - ClarityOne",
  description: "Customize your portfolio preferences and investment profile",
};

export default function SettingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}