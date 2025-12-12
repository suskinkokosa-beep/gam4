import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { translations } from "@/lib/translations";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { language, login, setNickname } = useStore();
  const t = translations[language].auth;
  const [step, setStep] = useState<'login' | 'setup'>('login');
  const [loading, setLoading] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [, setLocation] = useLocation();

  const handleGoogleLogin = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      login("user@example.com"); // Mock email
      setLoading(false);
      setStep('setup');
    }, 1500);
  };

  const handleSetupComplete = () => {
    if (!nicknameInput.trim()) return;
    setNickname(nicknameInput);
    onOpenChange(false);
    setLocation("/play");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 text-foreground sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-primary">
            {step === 'login' ? t.login_title : t.setup_title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {step === 'login' 
              ? "Join the world of Settlement Age. Your progress will be saved."
              : "Choose a name for your survivor."}
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 space-y-4">
          {step === 'login' ? (
            <Button 
              className="w-full h-12 text-lg font-medium bg-white text-black hover:bg-white/90"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
              )}
              {t.google_login}
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nickname">{t.nickname_label}</Label>
                <Input
                  id="nickname"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder={t.nickname_placeholder}
                  className="bg-black/20 border-white/10"
                />
              </div>
              <Button 
                className="w-full bg-primary hover:bg-primary/90 text-white"
                onClick={handleSetupComplete}
                disabled={!nicknameInput.trim()}
              >
                {t.start_adventure}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
