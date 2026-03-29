'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, Copy, Check, Database, RefreshCw, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const SETUP_SQL = `-- Photo Gallery টেবিল তৈরির SQL
-- এই SQL টি Supabase Dashboard > SQL Editor এ পেস্ট করে Run করুন

CREATE TABLE IF NOT EXISTS "BloggerSite" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "name" TEXT NOT NULL,
  "blogUrl" TEXT NOT NULL UNIQUE,
  "emailToPost" TEXT,
  "imageCount" INTEGER DEFAULT 0,
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMPTZ DEFAULT now(),
  "updatedAt" TIMESTAMPTZ DEFAULT now()
);

-- Row Level Security সক্রিয় করুন
ALTER TABLE "BloggerSite" ENABLE ROW LEVEL SECURITY;

-- Service role কে সব অপারেশন অনুমতি দিন
CREATE POLICY "Service role full access" ON "BloggerSite"
  FOR ALL USING (true) WITH CHECK (true);

-- Auto update timestamp ফাংশন তৈরি করুন
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger তৈরি করুন
DROP TRIGGER IF EXISTS update_BloggerSite_updated_at ON "BloggerSite";
CREATE TRIGGER update_BloggerSite_updated_at
  BEFORE UPDATE ON "BloggerSite"
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();`;

export function SetupCheck() {
  const [tableExists, setTableExists] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const checkTable = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/setup');
      const data = await res.json();
      setTableExists(data.tableExists);
    } catch {
      setTableExists(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkTable();
  }, []);

  const copySQL = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_SQL);
      setCopied(true);
      toast({
        title: 'SQL কপি হয়েছে!',
        description: 'এখন Supabase SQL Editor এ পেস্ট করে Run করুন',
      });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = SETUP_SQL;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  if (checking) {
    return (
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="flex items-center gap-3 py-6">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          <span className="text-sm text-blue-700">ডাটাবেস চেক করা হচ্ছে...</span>
        </CardContent>
      </Card>
    );
  }

  if (tableExists) {
    return (
      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardContent className="flex items-center gap-3 py-4">
          <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-emerald-800">ডাটাবেস সেটআপ সম্পন্ন ✅</p>
            <p className="text-xs text-emerald-600">সবকিছু ঠিকমতো কাজ করছে</p>
          </div>
          <Button variant="ghost" size="sm" onClick={checkTable}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-amber-200 bg-amber-50/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base text-amber-800">
          <AlertTriangle className="h-5 w-5" />
          ডাটাবেস সেটআপ প্রয়োজন
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-amber-700">
          অ্যাপ ব্যবহার করার আগে আপনার Supabase ডাটাবেসে টেবিল তৈরি করতে হবে।
        </p>

        <div className="space-y-2">
          <p className="text-sm font-medium text-amber-800">ধাপ:</p>
          <ol className="text-sm text-amber-700 space-y-1 list-decimal list-inside">
            <li>
              <a
                href="https://supabase.com/dashboard/project/gbkbhiqgoleaythmaffv/sql"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-medium hover:text-amber-900"
              >
                Supabase SQL Editor খুলুন →
              </a>
            </li>
            <li>নিচের SQL কোডটি কপি করুন</li>
            <li>SQL Editor এ পেস্ট করে <strong>Run</strong> ক্লিক করুন</li>
            <li>এই পেজে ফিরে এসে <strong>যাচাই করুন</strong> ক্লিক করুন</li>
          </ol>
        </div>

        {/* SQL Code Block */}
        <div className="relative">
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs overflow-x-auto max-h-64 overflow-y-auto font-mono">
            <code>{SETUP_SQL}</code>
          </pre>
          <Button
            size="sm"
            variant="secondary"
            className="absolute top-2 right-2"
            onClick={copySQL}
          >
            {copied ? (
              <><Check className="h-3.5 w-3.5 mr-1" /> কপি হয়েছে</>
            ) : (
              <><Copy className="h-3.5 w-3.5 mr-1" /> SQL কপি</>
            )}
          </Button>
        </div>

        <Button
          className="w-full bg-amber-600 hover:bg-amber-700"
          onClick={checkTable}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          যাচাই করুন
        </Button>
      </CardContent>
    </Card>
  );
}
