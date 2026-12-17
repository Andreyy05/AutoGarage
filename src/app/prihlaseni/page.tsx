"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Sparkles, Wrench } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { BrandLogo } from "@/components/brand-logo";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export default function PrihlaseniPage() {
  const router = useRouter();
  const { user, configured, isDemoSession, enterDemoMode, signIn, signUp } = useAuth();

  const [tab, setTab] = useState<"login" | "register" | "magic">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (configured && (user || isDemoSession)) {
      router.replace("/");
    }
  }, [configured, user, isDemoSession, router]);

  function handleEnterDemo() {
    enterDemoMode();
    router.push("/");
    router.refresh();
  }

  function resetFeedback() {
    setError(null);
    setMessage(null);
  }

  function validateEmail(raw: string): string | null {
    const trimmed = raw.trim();
    if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
      return "Zadejte prosím platnou e-mailovou adresu.";
    }
    return null;
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) return;

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      setMessage(null);
      return;
    }
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      setError(
        `Heslo musí mít alespoň ${MIN_PASSWORD_LENGTH} znaků.`
      );
      setMessage(null);
      return;
    }

    setLoading(true);
    resetFeedback();

    const { error: authError } = await signIn(email.trim(), password);
    setLoading(false);

    if (authError) {
      setError(translateAuthError(authError.message));
      return;
    }

    router.push("/");
    router.refresh();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) return;

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      setMessage(null);
      return;
    }
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      setError(
        `Heslo musí mít alespoň ${MIN_PASSWORD_LENGTH} znaků.`
      );
      setMessage(null);
      return;
    }
    if (password !== confirmPassword) {
      setError("Zadaná hesla se neshodují.");
      setMessage(null);
      return;
    }

    setLoading(true);
    resetFeedback();

    const { error: signUpError, needsEmailConfirmation } = await signUp(
      email.trim(),
      password
    );
    setLoading(false);

    if (signUpError) {
      setError(translateAuthError(signUpError.message));
      return;
    }

    if (needsEmailConfirmation) {
      setMessage(
        "Účet byl vytvořen. Na váš e-mail jsme odeslali potvrzovací odkaz — po jeho potvrzení se můžete přihlásit."
      );
      setPassword("");
      setConfirmPassword("");
      return;
    }

    router.push("/");
    router.refresh();
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) return;

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      setMessage(null);
      return;
    }

    setLoading(true);
    resetFeedback();

    try {
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      if (otpError) throw otpError;
      setMessage(
        "Přihlašovací odkaz byl odeslán na váš e-mail. Otevřete jej na tomto zařízení."
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Odeslání odkazu se nezdařilo.";
      setError(translateAuthError(msg));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#09090b] px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111113] text-blue-400">
            <BrandLogo className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            AutoGaráž
          </h1>
          <p className="text-sm text-zinc-400">
            Elektronická servisní knížka &amp; evidence nákladů
          </p>
        </div>

        {!configured ? (
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-300">
                <Wrench className="h-4 w-4" />
                Supabase není zatím připojen
              </CardTitle>
              <CardDescription className="text-zinc-300">
                Doplňte klíče do <code className="text-sky-300">.env.local</code>{" "}
                podle šablony <code className="text-sky-300">.env.example</code>{" "}
                a spusťte migraci{" "}
                <code className="text-sky-300">
                  supabase/migrations/001_init.sql
                </code>
                .
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => router.push("/")}>
                Otevřít aplikaci v lokálním režimu náhledu
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                {tab === "register"
                  ? "Registrace nového účtu"
                  : "Přihlášení do garáže"}
              </CardTitle>
              <CardDescription>
                Přistupujte ke své servisní knížce bezpečně z počítače i mobilu.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs
                value={tab}
                onValueChange={(value) => {
                  setTab(value as "login" | "register" | "magic");
                  resetFeedback();
                }}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="login">Přihlášení</TabsTrigger>
                  <TabsTrigger value="register">Registrace</TabsTrigger>
                  <TabsTrigger value="magic">Odkazem</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="email-login">E-mail</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                        <Input
                          id="email-login"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder="vas@email.cz"
                          className="pl-9"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="password-login">Heslo</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                        <Input
                          id="password-login"
                          type="password"
                          autoComplete="current-password"
                          required
                          minLength={MIN_PASSWORD_LENGTH}
                          placeholder={`Minimálně ${MIN_PASSWORD_LENGTH} znaků`}
                          className="pl-9"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                        {error}
                      </div>
                    )}
                    {message && (
                      <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                        {message}
                      </div>
                    )}

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Přihlašuji..." : "Přihlásit se"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="email-register">E-mail</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                        <Input
                          id="email-register"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder="vas@email.cz"
                          className="pl-9"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="password-register">Heslo</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                        <Input
                          id="password-register"
                          type="password"
                          autoComplete="new-password"
                          required
                          minLength={MIN_PASSWORD_LENGTH}
                          placeholder={`Minimálně ${MIN_PASSWORD_LENGTH} znaků`}
                          className="pl-9"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="password-confirm">Potvrzení hesla</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                        <Input
                          id="password-confirm"
                          type="password"
                          autoComplete="new-password"
                          required
                          minLength={MIN_PASSWORD_LENGTH}
                          placeholder="Zadejte heslo znovu"
                          className="pl-9"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                        {error}
                      </div>
                    )}
                    {message && (
                      <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                        {message}
                      </div>
                    )}

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Vytvářím účet..." : "Vytvořit účet"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="magic">
                  <form onSubmit={handleMagicLink} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="email-magic">E-mail</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                        <Input
                          id="email-magic"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder="vas@email.cz"
                          className="pl-9"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                        {error}
                      </div>
                    )}
                    {message && (
                      <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                        {message}
                      </div>
                    )}

                    <Button type="submit" className="w-full" disabled={loading}>
                      <Sparkles className="h-4 w-4" />
                      {loading ? "Odesílám..." : "Odeslat přihlašovací odkaz"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              <div className="mt-6 pt-5 border-t border-white/[0.08] space-y-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 hover:text-amber-100"
                  onClick={handleEnterDemo}
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  Vyzkoušet demo účet (bez registrace)
                </Button>
                <p className="text-center text-[11px] text-zinc-500">
                  Okamžitý náhled s ukázkovými vozidly uloženými lokálně v prohlížeči.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("anonymous sign-ins are disabled")) {
    return "Nejprve vyplňte svůj e-mail a heslo.";
  }
  if (lower.includes("invalid login credentials")) {
    return "Nesprávný e-mail nebo heslo.";
  }
  if (lower.includes("email not confirmed")) {
    return "E-mail zatím nebyl potvrzen. Zkontrolujte prosím svou schránku.";
  }
  if (lower.includes("user already registered")) {
    return "Uživatel s tímto e-mailem již existuje.";
  }
  if (
    lower.includes("unable to validate email address") ||
    lower.includes("invalid email")
  ) {
    return "Zadejte prosím platnou e-mailovou adresu.";
  }
  if (
    lower.includes("password should be at least") ||
    lower.includes("valid password")
  ) {
    return `Heslo musí mít alespoň ${MIN_PASSWORD_LENGTH} znaků.`;
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Příliš mnoho pokusů za krátkou dobu. Zkuste to prosím za chvíli.";
  }
  if (
    lower.includes("failed to fetch") ||
    lower.includes("network") ||
    lower.includes("fetch")
  ) {
    return "Chyba sítě. Zkontrolujte připojení k internetu a zkuste to znovu.";
  }
  return message;
}