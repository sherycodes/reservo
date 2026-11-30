import { Navbar } from '@/components/navbar';

export default function ReservationsLayout({
  children,
}: LayoutProps<'/reservations'>) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
