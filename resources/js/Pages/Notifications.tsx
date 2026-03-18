import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { translations } from '@/lib/translations';
import AppLayout from '@/Components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { MessageSquare, Phone } from 'lucide-react';

interface NotificationLog {
  id: string;
  notification_type: string;
  reminder_type: string;
  message: string;
  status: string;
  sent_at: string;
  schedule_id: string;
}

const Notifications = () => {
  const t = translations.notifications;
  const { user } = useAuth();
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get('/api/notifications')
      .then(({ data }) => {
        setLogs(data);
        setLoading(false);
      });
  }, [user]);

  const statusColor: Record<string, string> = {
    sent: 'bg-success/10 text-success',
    pending: 'bg-warning/10 text-warning',
    failed: 'bg-destructive/10 text-destructive',
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-3xl font-bold">{t.title}</h1>
          <p className="mt-1 text-muted-foreground">{t.subtitle}</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : logs.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            <p className="text-lg">{t.empty.title}</p>
            <p className="text-sm">{t.empty.subtitle}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <Card key={log.id} className="shadow-card">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    {log.notification_type === 'sms' ? (
                      <MessageSquare className="h-5 w-5 text-primary" />
                    ) : (
                      <Phone className="h-5 w-5 text-secondary" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{log.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(log.sent_at).toLocaleString()} · {log.reminder_type === '30_min' ? t.reminders.thirtyMin : t.reminders.tenMin} {t.reminders.suffix}
                    </p>
                  </div>
                  <Badge className={statusColor[log.status] || ''}>{log.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Notifications;
