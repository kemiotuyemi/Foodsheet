import { BottomNav } from "@/components/ui/bottom-nav";
import { Navbar } from "@/components/ui/navbar";

export default function ConsumerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-lg min-h-screen bg-[#FAFAFA] pb-20">
      {children}
      <BottomNav />
    </div>
  );
}
