
import * as React from "react";
import { Loader2 } from "lucide-react";
import AdminClientPage from "./admin-client-page";

// Server Component: Reads searchParams and renders the client component with suspense.
export default function AdminDashboardPage({ searchParams }: { searchParams: { tab?: string } }) {
    const tab = searchParams?.tab || 'missions';
    return (
        <React.Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin" /><p className="ml-2">Loading...</p></div>}>
            <AdminClientPage initialTab={tab} />
        </React.Suspense>
    );
}
