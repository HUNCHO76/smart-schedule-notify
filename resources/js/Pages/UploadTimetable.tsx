import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { translations } from '@/lib/translations';
import AppLayout from '@/Components/AppLayout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const UploadTimetable = () => {
  const t = translations.upload;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleUpload = async () => {
    if (!file || !user) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await api.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const uploadId = data?.upload_id;
      const detectedGroups: string[] = data?.detected_groups ?? [];
      const suggestedGroup: string | null = data?.suggested_group ?? null;
      const parsedSchedules = data?.parsed_schedules ?? [];

      if (!uploadId || parsedSchedules.length === 0) {
        toast.error('No schedules could be parsed from this timetable.');
        return;
      }

      const selectedGroup = suggestedGroup ?? (detectedGroups.length === 1 ? detectedGroups[0] : null);

      if (!selectedGroup) {
        toast.error('Multiple groups detected. Please complete group selection before saving schedules.');
        return;
      }

      await api.post('/api/confirm-group', {
        upload_id: uploadId,
        selected_group: selectedGroup,
      });

      toast.success(t.toasts.success);
      setFile(null);
      navigate('/schedule');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || t.toasts.failed);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-heading text-3xl font-bold">{t.title}</h1>
          <p className="mt-1 text-muted-foreground">{t.subtitle}</p>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>{t.selectFile}</CardTitle>
            <CardDescription>{t.supportedFormats}</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors cursor-pointer ${
                dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
              }`}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              {file ? (
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-lg font-medium">{t.dropTitle}</p>
                  <p className="text-sm text-muted-foreground">{t.dropSubtitle}</p>
                </>
              )}
            </div>

            <input
              id="file-input"
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />

            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="mt-6 w-full"
              size="lg"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.processing}
                </>
              ) : (
                t.uploadAndParse
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default UploadTimetable;
