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
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 pt-4 pb-16 md:px-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
