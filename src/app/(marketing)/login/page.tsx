'use client';

import { useState } from 'react';
import { signInWithEmail, signInWithGitHub } from '@/features/auth/actions';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmail(email);
      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send magic link.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGitHub() {
    setError('');
    setLoading(true);
    try {
      const url = await signInWithGitHub();
      if (url) router.push(url);
    } catch (err: any) {
      setError(err.message || 'GitHub sign-in failed.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0d0f12] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#4ec9b0] tracking-tight">DevFlow</h1>
          <p className="text-sm text-[#666] mt-1">Ship your week. One command at a time.</p>
        </div>

        {/* Terminal-style card */}
        <div className="bg-[#10131a] border border-[#1e2127] rounded-lg overflow-hidden">
          {/* Terminal header */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-[#1e2127]">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
            <span className="text-[10px] text-[#3a3d45] ml-2">login</span>
          </div>

          <div className="p-6">
            {sent ? (
              <div className="text-center">
                <p className="text-[#27c93f] text-sm mb-2">✓ Magic link sent!</p>
                <p className="text-[#666] text-xs">Check your email and click the link to sign in.</p>
              </div>
            ) : (
              <>
                {/* GitHub OAuth */}
                <button
                  onClick={handleGitHub}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-[#1e2127] hover:bg-[#2a2d35] text-[#e0e0e0] text-sm py-2.5 px-4 rounded-md transition-colors disabled:opacity-50 mb-4"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                  Continue with GitHub
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-px bg-[#1e2127]" />
                  <span className="text-[10px] text-[#3a3d45]">or</span>
                  <div className="flex-1 h-px bg-[#1e2127]" />
                </div>

                {/* Email magic link */}
                <form onSubmit={handleEmailSubmit}>
                  <label className="block text-xs text-[#666] mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full bg-[#0d0f12] border border-[#1e2127] rounded-md px-3 py-2 text-sm text-[#e0e0e0] placeholder:text-[#3a3d45] focus:outline-none focus:border-[#4ec9b0] transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-3 bg-[#4ec9b0] hover:bg-[#3db99e] text-[#0d0f12] text-sm font-semibold py-2.5 px-4 rounded-md transition-colors disabled:opacity-50"
                  >
                    Send magic link
                  </button>
                </form>

                {error && (
                  <p className="text-[#ff5f56] text-xs mt-3">✗ {error}</p>
                )}
              </>
            )}
          </div>
        </div>

        <p className="text-center text-[10px] text-[#3a3d45] mt-4">
          No password required. We'll send you a sign-in link.
        </p>
      </div>
    </div>
  );
}
