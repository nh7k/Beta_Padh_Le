import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { AppLayout } from "@/components/layout/AppLayout";

// Public Pages
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import NotFound from "@/pages/not-found";

// Admin Pages
import AdminDashboard from "@/pages/admin/index";
import AdminBooks from "@/pages/admin/books";
import AdminBookDetail from "@/pages/admin/book-detail";
import AdminIssues from "@/pages/admin/issues";
import AdminUsers from "@/pages/admin/users";
import AdminFines from "@/pages/admin/fines";
import AdminReservations from "@/pages/admin/reservations";

// Student Pages
import StudentDashboard from "@/pages/student/dashboard";
import BooksPage from "@/pages/student/books";
import BookDetail from "@/pages/student/book-detail";
import MyBooks from "@/pages/student/my-books";
import StudentReservations from "@/pages/student/reservations";
import StudentFines from "@/pages/student/fines";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function PublicRoute({ component: Component }: { component: React.ComponentType<any> }) {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      setLocation(user.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [isAuthenticated, user, setLocation]);

  if (isAuthenticated) return null;

  return (
    <div className="relative min-h-screen">
      <div className="bg-particles" />
      <Component />
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType<any> }) {
  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/">
        <PublicRoute component={Landing} />
      </Route>
      <Route path="/login">
        <PublicRoute component={Login} />
      </Route>
      <Route path="/register">
        <PublicRoute component={Register} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} />
      </Route>
      <Route path="/admin/books/:id">
        <ProtectedRoute component={AdminBookDetail} />
      </Route>
      <Route path="/admin/books">
        <ProtectedRoute component={AdminBooks} />
      </Route>
      <Route path="/admin/issues">
        <ProtectedRoute component={AdminIssues} />
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute component={AdminUsers} />
      </Route>
      <Route path="/admin/fines">
        <ProtectedRoute component={AdminFines} />
      </Route>
      <Route path="/admin/reservations">
        <ProtectedRoute component={AdminReservations} />
      </Route>

      {/* Student Routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={StudentDashboard} />
      </Route>
      <Route path="/books/:id">
        <ProtectedRoute component={BookDetail} />
      </Route>
      <Route path="/books">
        <ProtectedRoute component={BooksPage} />
      </Route>
      <Route path="/my-books">
        <ProtectedRoute component={MyBooks} />
      </Route>
      <Route path="/reservations">
        <ProtectedRoute component={StudentReservations} />
      </Route>
      <Route path="/fines">
        <ProtectedRoute component={StudentFines} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
