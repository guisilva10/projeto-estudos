import { AppSidebar } from "@/app/_components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/app/_components/ui/sidebar";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <div className="flex h-14 items-center px-2 md:px-4">
          <SidebarTrigger
            className="size-11 md:size-9"
            aria-label="Abrir ou fechar menu"
          />
        </div>
        <div className="flex w-full flex-1 flex-col gap-6 px-4 pt-2 pb-16 md:px-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
