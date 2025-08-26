import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Documents - ClarityOne",
  description: "Document management and storage",
};

export default function MyDocumentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}