
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";

const authSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type AuthValues = z.infer<typeof authSchema>;

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const isSignup = mode === "signup";

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<AuthValues>({
    resolver: zodResolver(authSchema),
  });

  async function onSubmit(values: AuthValues) {
    setLoading(true);
    setMessage("");
    setErrorMessage("");

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) throw error;

        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setMessage("Registration successful! Check your email to confirm your account.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });

        if (error) throw error;

        router.replace("/");
        router.refresh();
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function sendMagicLink() {
    const email = getValues("email");

    const emailResult = z.string().email().safeParse(email);

    if (!emailResult.success) {
      setErrorMessage("Enter a valid email address first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setErrorMessage("");

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          shouldCreateUser: false,
        },
      });

      if (error) throw error;

      setMessage("Magic link sent! Check your email inbox.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to send magic link."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf8f1] px-4 py-12">
      <div className="mx-auto max-w-md rounded-2xl border border-[#e2e5d8] bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="text-sm font-medium text-[#294b32] hover:underline"
        >
          ← Back to cafés
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-[#294b32]">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          {isSignup
            ? "Join the campus café community."
            : "Log in to continue your café crawls."}
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register("email")}
              className="w-full rounded-xl border border-[#dce2d3] px-4 py-3 outline-none focus:border-[#294b32]"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              {...register("password")}
              className="w-full rounded-xl border border-[#dce2d3] px-4 py-3 outline-none focus:border-[#294b32]"
              placeholder="At least 8 characters"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {errorMessage && (
            <p role="alert" className="text-sm text-red-600">
              {errorMessage}
            </p>
          )}

          {message && (
            <p role="status" className="text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#294b32] px-4 py-3 font-semibold text-white transition hover:bg-[#203c28] disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isSignup
                ? "Create account"
                : "Log in"}
          </button>

          {!isSignup && (
            <button
              type="button"
              onClick={sendMagicLink}
              disabled={loading}
              className="w-full rounded-xl border border-[#294b32] px-4 py-3 font-semibold text-[#294b32] hover:bg-[#f3f5ee] disabled:opacity-60"
            >
              Send me a magic link
            </button>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          {isSignup ? "Already have an account?" : "New to the community?"}{" "}
          <Link
            href={isSignup ? "/login" : "/signup"}
            className="font-semibold text-[#294b32] hover:underline"
          >
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </div>
    </main>
  );
}
