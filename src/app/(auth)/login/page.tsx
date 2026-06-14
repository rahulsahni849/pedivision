"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    practiceName: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (isRegister && form.password !== form.confirmPassword) {
      setError("Passwords don't match");
      setLoading(false);
      return;
    }

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const body = isRegister
        ? { name: form.name, email: form.email, password: form.password, practiceName: form.practiceName }
        : { email: form.email, password: form.password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Authentication failed");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-clinical-100">
            <Eye className="h-8 w-8 text-clinical-600" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">PediVision</h1>
          <p className="mt-1 text-sm text-gray-500">
            {isRegister ? "Create your practice account" : "Pediatric Visual Acuity Testing Platform"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {isRegister && (
            <>
              <Input
                label="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Dr. Sarah Johnson"
                required
              />
              <Input
                label="Practice Name"
                value={form.practiceName}
                onChange={(e) => setForm({ ...form, practiceName: e.target.value })}
                placeholder="Downtown Eye Care"
              />
            </>
          )}

          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="clinician@practice.com"
            required
          />

          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder={isRegister ? "Create a password" : "Enter your password"}
            required
          />

          {isRegister && (
            <Input
              label="Confirm Password"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Confirm your password"
              required
            />
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            {isRegister ? "Create Account" : "Sign in"}
          </Button>

          <p className="text-center text-xs text-gray-500">
            HIPAA-compliant • {isRegister ? "Start your free trial" : "MFA-enabled"}
          </p>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => { setIsRegister(!isRegister); setError(""); }}
            className="text-sm text-clinical-600 hover:text-clinical-700 font-medium"
          >
            {isRegister ? "Already have an account? Sign in" : "New practice? Create account"}
          </button>
        </div>

        {!isRegister && (
          <div className="border-t border-gray-200 pt-4 text-center">
            <p className="text-xs text-gray-400 mb-2">Demo credentials:</p>
            <p className="text-xs text-gray-400">admin@pedivision.com / password</p>
            <p className="text-xs text-gray-400">clinician@pedivision.com / password</p>
          </div>
        )}
      </div>
    </div>
  );
}
