import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { translations } from '@/lib/translations';
import AppLayout from '@/Components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Switch } from '@/Components/ui/switch';
import { Label } from '@/Components/ui/label';
import { Input } from '@/Components/ui/input';
import { Button } from '@/Components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface Profile {
  full_name: string;
  phone_number: string;
  sms_enabled: boolean;
  voice_enabled: boolean;
  reminder_30_min: boolean;
  reminder_10_min: boolean;
}

const SettingsPage = () => {
  const t = translations.settings;
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get('/api/profile').then(({ data }) => setProfile(data));
  }, [user]);

  const handleSave = async () => {
    if (!user || !profile) return;
    setSaving(true);
    try {
      await api.put('/api/profile', profile);
      toast.success(t.save.success);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return <AppLayout><div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-heading text-3xl font-bold">{t.title}</h1>
          <p className="mt-1 text-muted-foreground">{t.subtitle}</p>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>{t.profile.title}</CardTitle>
            <CardDescription>{t.profile.subtitle}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t.profile.fullName}</Label>
              <Input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>{t.profile.phoneNumber}</Label>
              <Input value={profile.phone_number} onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>{t.notificationPreferences.title}</CardTitle>
            <CardDescription>{t.notificationPreferences.subtitle}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>{t.notificationPreferences.smsTitle}</Label>
                <p className="text-sm text-muted-foreground">{t.notificationPreferences.smsSubtitle}</p>
              </div>
              <Switch checked={profile.sms_enabled} onCheckedChange={(v) => setProfile({ ...profile, sms_enabled: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>{t.notificationPreferences.voiceTitle}</Label>
                <p className="text-sm text-muted-foreground">{t.notificationPreferences.voiceSubtitle}</p>
              </div>
              <Switch checked={profile.voice_enabled} onCheckedChange={(v) => setProfile({ ...profile, voice_enabled: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>{t.notificationPreferences.reminder30Title}</Label>
                <p className="text-sm text-muted-foreground">{t.notificationPreferences.reminder30Subtitle}</p>
              </div>
              <Switch checked={profile.reminder_30_min} onCheckedChange={(v) => setProfile({ ...profile, reminder_30_min: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>{t.notificationPreferences.reminder10Title}</Label>
                <p className="text-sm text-muted-foreground">{t.notificationPreferences.reminder10Subtitle}</p>
              </div>
              <Switch checked={profile.reminder_10_min} onCheckedChange={(v) => setProfile({ ...profile, reminder_10_min: v })} />
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={saving} className="w-full">
          {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t.save.saving}</> : t.save.button}
        </Button>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
