import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="site flex flex-col pb-[calc(60px+env(safe-area-inset-bottom))] md:pb-0">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
