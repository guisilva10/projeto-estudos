"use client";

import { CheckIcon, LayoutDashboardIcon, ListTodoIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/app/_components/ui/sidebar";
import { useTasks } from "@/features/tasks/presentation/use-tasks";

const NAV_ITEMS = [
  { href: "/", label: "Visão geral", icon: LayoutDashboardIcon },
  { href: "/tasks", label: "Tarefas", icon: ListTodoIcon },
] as const;

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { tasks } = useTasks();
  const pendingCount = tasks?.filter((task) => task.status !== "done").length;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 flex-row items-center gap-2.5 px-4 group-data-[collapsible=icon]:px-2">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"
        >
          <CheckIcon className="size-5" strokeWidth={3} />
        </span>
        <span className="truncate font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
          Projeto Estudos
        </span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Principal">
              <SidebarMenu>
                {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      className="h-11 data-active:shadow-xs md:h-10"
                      isActive={pathname === href}
                      tooltip={label}
                      render={
                        <Link
                          href={href}
                          aria-current={pathname === href ? "page" : undefined}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </SidebarMenuButton>
                    {href === "/tasks" && !!pendingCount && (
                      <SidebarMenuBadge className="top-1/2! -translate-y-1/2">
                        <span className="sr-only">Pendentes: </span>
                        {pendingCount}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
