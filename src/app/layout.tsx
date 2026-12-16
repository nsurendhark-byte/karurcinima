import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Karur Cinemas | Official Cinema Discovery & Online Ticket Booking",
  description:
    "Discover movies, explore 4K Dolby Atmos & RGB Laser theatres across Karur (Ajantha Ellora, Thinnappa, Kalaiarangam Kavithalaya, Amutha Ponamutha), and book seats online.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="min-h-screen bg-cinema-black text-white flex flex-col selection:bg-cinema-gold selection:text-black">
        <Navbar initialUser={user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
