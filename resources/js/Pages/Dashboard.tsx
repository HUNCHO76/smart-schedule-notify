import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { translations } from '@/lib/translations';
import AppLayout from '@/Components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { CalendarDays, Bell, Upload, BookOpen } from 'lucide-react';

const Dashboard = () => {
  const t = translations.dashboard;
  const { user } = useAuth();
  const [stats, setStats] = useState({ schedules: 0, uploads: 0, notifications: 0, todayClasses: 0 });
  const [profile, setProfile] = useState<{ full_name: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    api.get('/api/dashboard').then(({ data }) => {
      setProfile(data.profile);
      setStats(data.stats);
    });
  }, [user]);

  const statCards = [
    { label: t.stats.totalCourses, value: stats.schedules, icon: BookOpen, color: 'text-primary' },
    { label: t.stats.todayClasses, value: stats.todayClasses, icon: CalendarDays, color: 'text-secondary' },
    { label: t.stats.uploads, value: stats.uploads, icon: Upload, color: 'text-accent' },
    { label: t.stats.notificationsSent, value: stats.notifications, icon: Bell, color: 'text-success' },
  ];

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-heading text-3xl font-bold">
            {t.title} {profile?.full_name || t.fallbackName}
          </h1>
          <p className="mt-1 text-muted-foreground">{t.subtitle}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div key={label}>
              <Card className="shadow-card hover:shadow-card-hover transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                  <Icon className={`h-5 w-5 ${color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-heading">{value}</div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
