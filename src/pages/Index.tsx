import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Building2, Clock, Users, BarChart3, ArrowRight } from 'lucide-react';

export default function Index() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(user?.role === 'manager' ? '/manager/dashboard' : '/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/10" />
        <div className="container relative mx-auto px-4 py-20">
          <nav className="mb-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <Building2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">AttendEase</span>
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => navigate('/login')}>
                Sign In
              </Button>
              <Button onClick={() => navigate('/register')}>
                Get Started
              </Button>
            </div>
          </nav>

          <div className="mx-auto max-w-3xl text-center animate-fade-in">
            <h1 className="text-5xl font-bold tracking-tight md:text-6xl">
              Modern Employee
              <span className="block text-primary">Attendance System</span>
            </h1>
            <p className="mt-6 text-xl text-muted-foreground">
              Streamline your team's attendance tracking with our intuitive platform. 
              Easy check-ins, comprehensive reports, and real-time insights.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button size="xl" onClick={() => navigate('/register')} className="gap-2">
                Start Free Trial
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button size="xl" variant="outline" onClick={() => navigate('/login')}>
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-20">
        <h2 className="text-center text-3xl font-bold mb-12">Everything you need</h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon={<Clock className="h-6 w-6" />}
            title="Easy Check-In/Out"
            description="Mark attendance with a single click. Track check-in and check-out times automatically."
          />
          <FeatureCard
            icon={<Users className="h-6 w-6" />}
            title="Team Management"
            description="Managers can view and manage their team's attendance from a centralized dashboard."
          />
          <FeatureCard
            icon={<BarChart3 className="h-6 w-6" />}
            title="Detailed Reports"
            description="Generate comprehensive reports with filters and export to CSV for further analysis."
          />
        </div>
      </div>

      {/* Demo Credentials */}
      <div className="container mx-auto px-4 pb-20">
        <div className="mx-auto max-w-md rounded-2xl bg-card border p-8 text-center">
          <h3 className="text-lg font-semibold mb-4">Try the Demo</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Employee:</strong> john@company.com / password123</p>
            <p><strong>Manager:</strong> sarah@company.com / password123</p>
          </div>
          <Button className="mt-6" onClick={() => navigate('/login')}>
            Sign In with Demo Account
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2024 AttendEase. Employee Attendance System.
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="rounded-xl border bg-card p-6 transition-all duration-200 hover:shadow-card-hover">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
