import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";
import { cn } from "@/app/_lib/utils";
import { TooltipProvider } from "./_components/ui/tooltip";
import { Toaster } from "./_components/ui/toast";
import { AppTRPCProvider } from "./_trpc/provider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Projeto Estudos",
  description: "Estudando durante 30 dias seguidos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        poppins.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          <AppTRPCProvider>{children}</AppTRPCProvider>
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  );
}
