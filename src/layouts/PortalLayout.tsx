import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { LoadingState, PortalFooter, PortalHeader } from "@/components/common";
import { PAGE_CONTAINER, cn } from "@/utils";

export function PortalLayout() {
  return <><PortalHeader /><Suspense fallback={<main className={cn(PAGE_CONTAINER, "min-h-[calc(100vh-61px)] py-12")}><LoadingState label="正在加载页面" /></main>}><Outlet /></Suspense><PortalFooter /></>;
}
