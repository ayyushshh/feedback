import Navbar from "@/components/navbar"

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
        <body className="min-h-full flex flex-col">
            <Navbar />
            {children}
        </body>
    </html>
  );
}
