import type { Metadata } from "next";
import { Onest, Unbounded } from "next/font/google";
import { Footer } from "@/components/footer";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: "700" });

export const metadata: Metadata = {
  title: "Lunch Pro",
  description: "Office lunch sign-ups and invoices.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${onest.variable} ${unbounded.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col max-lg:has-data-[tabs=manager]:pb-14 max-sm:has-data-[tabs=employee]:pb-14">
        {children}
        <Footer />
      </body>
    </html>
  );
}
