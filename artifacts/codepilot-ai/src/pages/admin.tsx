import { useState, useEffect, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Users, Activity, Clock, Calendar } from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalAiRequests: number;
  requestsLast24h: number;
  requestsLast7d: number;
  byType: Array<{ type: string; count: number }>;
  recentUsers: Array<{
    email: string | null;
    name: string | null;
    createdAt: string;
    lastSeenAt: string;
  }>;
  topUsers: Array<{
    email: string | null;
    name: string | null;
    requestCount: number;
  }>;
}

const apiBase = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/api`;

function buildAuthHeader(username: string, password: string): string {
  return `Basic ${btoa(`${username}:${password}`)}`;
}

export function AdminPage() {
  const [authHeader, setAuthHeader] = useState<string | null>(() =>
    sessionStorage.getItem("pointer-admin-auth"),
  );
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadStats(header: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase}/admin/stats`, {
        headers: { Authorization: header },
      });
      if (res.status === 401) {
        sessionStorage.removeItem("pointer-admin-auth");
        setAuthHeader(null);
        setError("Invalid credentials.");
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as AdminStats;
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authHeader) loadStats(authHeader);
  }, [authHeader]);

  if (!authHeader) {
    return <LoginForm onSuccess={(h) => {
      sessionStorage.setItem("pointer-admin-auth", h);
      setAuthHeader(h);
    }} />;
  }

  return (
    <div className="min-h-[100dvh] bg-background text-foreground p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
              Pointer.Dev Admin
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Usage and activity dashboard
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              sessionStorage.removeItem("pointer-admin-auth");
              setAuthHeader(null);
              setStats(null);
            }}
          >
            Sign out
          </Button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
            {error}
          </div>
        )}

        {loading && !stats && (
          <div className="text-center text-muted-foreground py-12">Loading…</div>
        )}

        {stats && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard icon={Users} label="Total signups" value={stats.totalUsers} />
              <StatCard icon={Activity} label="Total AI requests" value={stats.totalAiRequests} />
              <StatCard icon={Clock} label="Last 24h" value={stats.requestsLast24h} />
              <StatCard icon={Calendar} label="Last 7 days" value={stats.requestsLast7d} />
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <Card title="Requests by feature">
                {stats.byType.length === 0 ? (
                  <Empty text="No AI requests yet." />
                ) : (
                  <ul className="space-y-2">
                    {stats.byType.map((b) => (
                      <li
                        key={b.type}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="capitalize">{b.type}</span>
                        <span className="font-mono text-purple-300">{b.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card title="Top users by usage">
                {stats.topUsers.length === 0 ? (
                  <Empty text="No users yet." />
                ) : (
                  <ul className="space-y-2">
                    {stats.topUsers.map((u, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate">
                          {u.name || u.email || "Anonymous"}
                        </span>
                        <span className="font-mono text-purple-300 shrink-0 ml-2">
                          {u.requestCount}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            <Card title="Recent signups">
              {stats.recentUsers.length === 0 ? (
                <Empty text="No signups yet." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground border-b border-border/50">
                        <th className="py-2 pr-4 font-medium">Name</th>
                        <th className="py-2 pr-4 font-medium">Email</th>
                        <th className="py-2 pr-4 font-medium">Joined</th>
                        <th className="py-2 pr-4 font-medium">Last seen</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentUsers.map((u, i) => (
                        <tr key={i} className="border-b border-border/30">
                          <td className="py-2 pr-4">{u.name || "—"}</td>
                          <td className="py-2 pr-4 text-muted-foreground">{u.email || "—"}</td>
                          <td className="py-2 pr-4 text-muted-foreground">
                            {new Date(u.createdAt).toLocaleString()}
                          </td>
                          <td className="py-2 pr-4 text-muted-foreground">
                            {new Date(u.lastSeenAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl p-5 bg-card/50 border border-border/50 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-muted-foreground text-xs mb-2">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <div className="text-3xl font-bold bg-gradient-to-br from-purple-300 to-blue-300 bg-clip-text text-transparent">
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5 bg-card/50 border border-border/50 backdrop-blur-sm">
      <h3 className="font-semibold mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground py-3">{text}</p>;
}

function LoginForm({ onSuccess }: { onSuccess: (header: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const header = buildAuthHeader(username, password);
    try {
      const res = await fetch(`${apiBase}/admin/login`, {
        method: "POST",
        headers: { Authorization: header },
      });
      if (res.ok) {
        onSuccess(header);
      } else {
        setError("Invalid username or password.");
      }
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl p-8 bg-card/60 border border-purple-500/20 backdrop-blur-sm shadow-2xl shadow-purple-900/30"
      >
        <div className="flex items-center justify-center w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 mb-4">
          <Lock className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold text-center mb-1">Admin access</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Restricted area
        </p>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="u">Username</Label>
            <Input
              id="u"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p">Password</Label>
            <Input
              id="p"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}
          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </div>
      </form>
    </div>
  );
}
