import type { Metadata } from "next";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import "./globals.css";

/** No static prerender: Convex useQuery needs real backend or runs with stub only in browser. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pharmacie Garde MA",
  description: "Find the nearest open pharmacy in Morocco",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-gray-50 antialiased">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
