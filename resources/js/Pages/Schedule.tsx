import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { translations } from '@/lib/translations';
import AppLayout from '@/Components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';

interface ScheduleEntry {
  id: string;
  course_name: string;
  day: string;
  start_time: string;
  end_time: string;
  room: string | null;
  lecturer: string | null;
  is_active: boolean;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_COLORS: Record<string, string> = {
  Monday: 'bg-primary/10 text-primary',
  Tuesday: 'bg-secondary/10 text-secondary',
  Wednesday: 'bg-accent/10 text-accent-foreground',
  Thursday: 'bg-success/10 text-success',
  Friday: 'bg-destructive/10 text-destructive',
  Saturday: 'bg-muted text-muted-foreground',
  Sunday: 'bg-muted text-muted-foreground',
};

const Schedule = () => {
  const t = translations.schedule;
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ course_name: '', day: 'Monday', start_time: '', end_time: '', room: '', lecturer: '' });

  const fetchSchedules = async () => {
    if (!user) return;
    const { data } = await api.get('/api/schedules');
    setSchedules(data);
    setLoading(false);
  };

  useEffect(() => { fetchSchedules(); }, [user]);

  const handleDelete = async (id: string) => {
    await api.delete(`/api/schedules/${id}`);
    toast.success(t.toasts.removed);
    fetchSchedules();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await api.post('/api/schedules', form);
      toast.success(t.toasts.added);
      setAddOpen(false);
      setForm({ course_name: '', day: 'Monday', start_time: '', end_time: '', room: '', lecturer: '' });
      fetchSchedules();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const grouped = DAYS.reduce<Record<string, ScheduleEntry[]>>((acc, day) => {
    acc[day] = schedules.filter((s) => s.day === day);
    return acc;
  }, {});

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold">{t.title}</h1>
            <p className="mt-1 text-muted-foreground">{schedules.length} {t.activeCoursesSuffix}</p>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" />{t.addCourse}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t.addCourseManually}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-2">
                  <Label>{t.labels.courseName}</Label>
                  <Input value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label>{t.labels.day}</Label>
                  <Select value={form.day} onValueChange={(v) => setForm({ ...form, day: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DAYS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t.labels.startTime}</Label>
                    <Input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <Label>{t.labels.endTime}</Label>
                    <Input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t.labels.room}</Label>
                    <Input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>{t.labels.lecturer}</Label>
                    <Input value={form.lecturer} onChange={(e) => setForm({ ...form, lecturer: e.target.value })} />
                  </div>
                </div>
                <Button type="submit" className="w-full">{t.addCourseButton}</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <div className="space-y-4">
            {DAYS.map((day) =>
              grouped[day].length > 0 ? (
                <Card key={day} className="shadow-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Badge className={DAY_COLORS[day]}>{day}</Badge>
                      <span className="text-sm text-muted-foreground">{grouped[day].length} {t.classCountSuffix}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {grouped[day].map((s) => (
                        <div key={s.id} className="flex items-center justify-between rounded-lg border p-4">
                          <div className="space-y-1">
                            <p className="font-semibold">{s.course_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)}
                              {s.room && ` · ${s.room}`}
                              {s.lecturer && ` · ${s.lecturer}`}
                            </p>
                          </div>
                          <Button className="h-10 w-10 p-0" onClick={() => handleDelete(s.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : null
            )}
            {schedules.length === 0 && (
              <div className="py-16 text-center text-muted-foreground">
                <p className="text-lg">{t.empty.title}</p>
                <p className="text-sm">{t.empty.subtitle}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Schedule;
