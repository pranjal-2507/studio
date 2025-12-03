import React, { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { BRAND } from '../constants/brand';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { signIn, signInWithProvider } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const emailDomain = email.split('@')[1]?.toLowerCase();

        if (emailDomain !== 'newtral.io') {
            setError('Access restricted. Please use your @newtral.io email address.');
            setIsLoading(false);
            return;
        }

        try {
            await signIn(email, password);
            // No need to call onLogin - AuthContext will handle the user state
        } catch (err) {
            const msg = err?.message ?? 'Sign-in failed. Please try again.';
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    // Google OAuth sign-in
    const handleGoogleSignIn = async () => {
        setError('');
        setIsLoading(true);
        try {
            await signInWithProvider('google');
        } catch (err) {
            console.error('Google sign-in error:', err);

            // Check if error is from database trigger blocking unauthorized domain
            const errorMessage = err?.message || '';

            if (errorMessage.includes('Access restricted') ||
                errorMessage.includes('newtral.io') ||
                errorMessage.includes('Database error') ||
                errorMessage.includes('unexpected_failure')) {
                // Show detailed alert for unauthorized domain
                alert(`Access Restricted\n\nOnly @newtral.io email addresses are allowed.\n\nPlease use your Newtral company email to access this application.`);
                setError('Only @newtral.io email addresses are allowed.');
            } else {
                setError(errorMessage || 'Google sign-in failed. Please try again.');
            }

            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fadeIn">

                {/* Header */}
                <div className="bg-[#131313] p-8 text-center relative overflow-hidden">
                    <div
                        className="absolute inset-0 opacity-20"
                        style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                    ></div>
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#F76834] flex items-center justify-center text-white font-bold text-3xl shadow-lg mb-4">
                            N
                        </div>
                        <h1
                            className="text-2xl font-bold text-white mb-1"
                            style={{ fontFamily: BRAND.fonts.heading }}
                        >
                            Welcome Back
                        </h1>
                        <p
                            className="text-gray-400 text-sm"
                            style={{ fontFamily: BRAND.fonts.body }}
                        >
                            Sign in to Newtral Studio
                        </p>
                    </div>
                </div>

                {/* Form */}
                <div className="p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label
                                className="block text-sm font-semibold text-[#131313] mb-2"
                                style={{ fontFamily: BRAND.fonts.heading }}
                            >
                                Email
                            </label>
                            <div className="relative">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="yourname@newtral.io"
                                    className={`w-full p-3 pl-4 rounded-lg border border-gray-200 focus:border-[#6C63FF] focus:ring-[#6C63FF] focus:ring-2 focus:ring-opacity-20 outline-none transition-all`}
                                    style={{ fontFamily: BRAND.fonts.body }}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                className="block text-sm font-semibold text-[#131313] mb-2"
                                style={{ fontFamily: BRAND.fonts.heading }}
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className={`w-full p-3 pl-4 rounded-lg border ${error && (error.toLowerCase().includes('password') || error.toLowerCase().includes('credentials'))
                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                                        : 'border-gray-200 focus:border-[#6C63FF] focus:ring-[#6C63FF]'
                                        } focus:ring-2 focus:ring-opacity-20 outline-none transition-all`}
                                    style={{ fontFamily: BRAND.fonts.body }}
                                    required
                                />
                            </div>

                            {error && (
                                <p className="mt-2 text-xs text-red-500 flex items-center gap-1 font-medium animate-shake">
                                    <Lock size={12} /> {error}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-all shadow-md ${isLoading
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-[#6C63FF] to-[#F76834] hover:opacity-90 transform hover:-translate-y-0.5'
                                }`}
                            style={{ fontFamily: BRAND.fonts.heading }}
                        >
                            {isLoading ? 'Verifying...' : <>Sign In <ArrowRight size={18} /></>}
                        </button>
                    </form>

                    <div className="mt-4 flex items-center gap-3">
                        <div className="flex-1 h-px bg-gray-200" />
                        <div className="text-xs text-gray-400">or</div>
                        <div className="flex-1 h-px bg-gray-200" />
                    </div>

                    {/* Google Sign-In */}
                    <div className="mt-4">
                        {/* Info message about email restriction */}
                        <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-xs text-blue-800 text-center" style={{ fontFamily: BRAND.fonts.body }}>
                                <strong>Note:</strong> Only <strong>@newtral.io</strong> email addresses are allowed to sign in.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            disabled={isLoading}
                            className={`w-full mt-2 py-3 rounded-lg bg-white border border-gray-300 flex items-center justify-center gap-3 shadow-sm hover:bg-gray-50 transition ${isLoading ? 'opacity-60 cursor-not-allowed' : ''
                                }`}
                        >
                            {/* Inline Google SVG icon */}
                            <svg width="18" height="18" viewBox="0 0 533.5 544.3" xmlns="http://www.w3.org/2000/svg" className="inline-block">
                                <path fill="#4285f4" d="M533.5 278.4c0-18.7-1.5-37.1-4.3-54.7H272.1v103.5h146.9c-6.3 34.1-25.1 62.9-53.7 82.1v68.2h86.8c50.9-46.9 81.4-116 81.4-199.1z" />
                                <path fill="#34a853" d="M272.1 544.3c72.6 0 133.6-24.2 178.1-65.7l-86.8-68.2c-24.1 16.2-54.9 25.8-91.3 25.8-70 0-129.4-47.3-150.6-110.9H34.8v69.4C79.4 482.2 168.6 544.3 272.1 544.3z" />
                                <path fill="#fbbc04" d="M121.5 325.3c-10.9-32.7-10.9-67.9 0-100.6V155.3H34.8c-39.3 77.9-39.3 169.4 0 247.3l86.7-77.3z" />
                                <path fill="#ea4335" d="M272.1 107.4c39.5-.6 77.4 14.1 106.4 40.8l79.6-79.6C405.6 23.7 345.9 0 272.1 0 168.6 0 79.4 62.1 34.8 155.3l86.7 69.4c21.2-63.6 80.6-110.9 150.6-110.9z" />
                            </svg>

                            <span className="text-sm font-medium">Sign in with Google</span>
                        </button>
                    </div>

                    <div className="mt-8 text-center">
                        <p
                            className="text-xs text-gray-400"
                            style={{ fontFamily: BRAND.fonts.body }}
                        >
                            Restricted to authorized personnel only.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
