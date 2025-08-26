import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meetings - ClarityOne",
  description: "Meeting management and scheduling",
};

export default function MeetingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}