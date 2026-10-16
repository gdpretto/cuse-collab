import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CuseCollab",
  description: "CuseCollab",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
