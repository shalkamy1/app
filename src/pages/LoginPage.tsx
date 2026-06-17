import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import authService from '@/services/authService';
import { useFormValidation } from '@/hooks/useFormValidation';

export function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [token, setToken] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
    const [isResetPasswordMode, setIsResetPasswordMode] = useState(false);
    const [forgotPasswordStatus, setForgotPasswordStatus] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const validationSchema = React.useMemo(() => {
        if (isResetPasswordMode) {
            return {
                email: [{ type: 'required', message: 'Email is required' } as const, { type: 'email', message: 'Please enter a valid email' } as const],
                password: [{ type: 'required', message: 'Password is required' } as const],
                token: [{ type: 'required', message: 'Token is required' } as const],
                password_confirmation: [
                    { type: 'required', message: 'Please confirm your password' } as const,
                    { type: 'custom', validate: (val: string | undefined, formData: any) => val !== formData?.password ? 'Passwords do not match' : null } as const
                ]
            };
        }
        if (isForgotPasswordMode) {
            return {
                email: [{ type: 'required', message: 'Email is required' } as const, { type: 'email', message: 'Please enter a valid email' } as const]
            };
        }
        return {
            email: [{ type: 'required', message: 'Email is required' } as const, { type: 'email', message: 'Please enter a valid email' } as const],
            password: [{ type: 'required', message: 'Password is required' } as const]
        };
    }, [isResetPasswordMode, isForgotPasswordMode]);

    const { errors, validate, clearError } = useFormValidation<{ email: string; password?: string; token?: string; password_confirmation?: string }>(validationSchema as any);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate({ email, password })) return;
        setIsLoading(true);
        setError('');

        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err: unknown) {
            const axiosError = err as { isAxiosError?: boolean; response?: { data?: { message?: string, errors?: Record<string, string[]> } } };
            if (axiosError.isAxiosError && axiosError.response?.data) {
                const serverError = axiosError.response.data.errors?.email?.[0] || axiosError.response.data.message;
                setError(serverError || 'Invalid credentials. Please try again.');
            } else if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate({ email })) return;
        setIsLoading(true);
        setError('');
        setForgotPasswordStatus('');

        try {
            const response = await authService.forgotPassword(email);
            setForgotPasswordStatus(response.status || 'Password reset link sent! Check your email.');
            setIsForgotPasswordMode(false);
            setIsResetPasswordMode(true);
        } catch (err: unknown) {
            const axiosError = err as { isAxiosError?: boolean; response?: { data?: { message?: string, errors?: Record<string, string[]> } } };
            if (axiosError.isAxiosError && axiosError.response?.data) {
                const serverError = axiosError.response.data.errors?.email?.[0] || axiosError.response.data.message;
                setError(serverError || 'Failed to send reset link. Please check the email and try again.');
            } else if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate({ email, token, password, password_confirmation: passwordConfirmation })) return;
        setIsLoading(true);
        setError('');
        setForgotPasswordStatus('');
        
        if (password !== passwordConfirmation) {
            setError("Passwords do not match.");
            setIsLoading(false);
            return;
        }

        try {
            const response = await authService.resetPassword({ email, token, password, password_confirmation: passwordConfirmation });
            setForgotPasswordStatus(response.status || 'Password successfully reset! You can now log in.');
            setIsResetPasswordMode(false);
            setIsForgotPasswordMode(false);
            setPassword('');
            setPasswordConfirmation('');
            setToken('');
        } catch (err: unknown) {
            const axiosError = err as { isAxiosError?: boolean; response?: { data?: { message?: string, errors?: Record<string, string[]> } } };
            if (axiosError.isAxiosError && axiosError.response?.data) {
                const serverError = axiosError.response.data.errors?.email?.[0] || axiosError.response.data.errors?.password?.[0] || axiosError.response.data.message;
                setError(serverError || 'Failed to reset password. Token may be invalid or expired.');
            } else if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800">
                {/* Animated Background Shapes */}
                <div className="absolute inset-0">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }}></div>
                    <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s' }}></div>
                    <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-indigo-300/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '5s' }}></div>
                </div>

                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 opacity-[0.03]" style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                    backgroundSize: '60px 60px'
                }}></div>

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-between p-12 w-full">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg p-1.5 border-2 border-white/50">
                            <img src="/toka-logo-1.png" alt="Toka Logo" className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight">Admin Portal</h1>
                            <p className="text-indigo-200 text-xs tracking-widest uppercase"></p>
                        </div>
                    </div>

                    {/* Hero Text */}
                    <div className="max-w-lg">
                        <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6">
                            Manage Your<br />
                            <span className="bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                                University Ecosystem
                            </span>
                        </h2>
                        <p className="text-indigo-200 text-lg leading-relaxed mb-8">
                            Streamline academic operations, monitor student performance, and drive institutional excellence from a single, unified platform.
                        </p>

                        {/* Feature Cards */}
                        <div className="space-y-3">
                            {[
                                { label: 'Student & Faculty Management', desc: 'Complete lifecycle management' },
                                { label: 'Real-Time Analytics', desc: 'Data-driven decision making' },
                                { label: 'Course & Schedule Orchestration', desc: 'Smart conflict detection' },
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl px-5 py-3.5 border border-white/10 hover:bg-white/15 transition-colors group cursor-default">
                                    <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0 group-hover:scale-125 transition-transform"></div>
                                    <div>
                                        <div className="text-white font-medium text-sm">{feature.label}</div>
                                        <div className="text-indigo-300 text-xs">{feature.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-indigo-300 text-sm">
                        © 2026  Administration System
                    </div>
                </div>
            </div>

            {/* Right Panel — Login Form */}
            <div className="flex-1 flex items-center justify-center bg-slate-50 px-6 py-12 relative">
                {/* Subtle Background Pattern */}
                <div className="absolute inset-0 opacity-[0.02]" style={{
                    backgroundImage: `radial-gradient(circle, #6366f1 1px, transparent 1px)`,
                    backgroundSize: '24px 24px'
                }}></div>

                <div className="w-full max-w-md relative z-10">
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
                        <div className="w-14 h-14 bg-white text-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200/50 p-1.5 border border-slate-100">
                            <img src="/toka-logo-1.png" alt="Toka Logo" className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Admin Portal</h1>
                            <p className="text-indigo-600 text-xs tracking-widest uppercase"></p>
                        </div>
                    </div>

                    {/* Welcome Header */}
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
                            {isResetPasswordMode ? 'Create new password' : isForgotPasswordMode ? 'Reset password' : 'Welcome back'}
                        </h2>
                        <p className="text-slate-500 mt-2">
                            {isResetPasswordMode
                                ? 'Enter the token you received and your new password.'
                                : isForgotPasswordMode 
                                    ? 'Enter your email address and we\'ll send you a link to reset your password.' 
                                    : 'Sign in to your admin account to continue.'}
                        </p>
                    </div>

                    {isResetPasswordMode ? (
                        <form onSubmit={handleResetPassword} className="space-y-5">
                            {forgotPasswordStatus && (
                                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-700">
                                    {forgotPasswordStatus}
                                </div>
                            )}
                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}
                            <div>
                                <label htmlFor="reset-token" className="block text-sm font-medium text-slate-700 mb-1.5">Reset Token <span className="text-red-500">*</span></label>
                                <input id="reset-token" type="text" value={token} onChange={(e) => { setToken(e.target.value); clearError('token'); }} placeholder="Enter token from email" required className={`w-full px-4 py-3 bg-white border ${errors.token ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-200 focus:border-indigo-500'} rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm`} />
                                {errors.token && <p className="text-xs text-red-500 mt-1">{errors.token}</p>}
                            </div>
                            <div>
                                <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 mb-1.5">Email Address <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input id="reset-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearError('email'); }} placeholder="admin@edusphere.edu" required className={`w-full pl-11 pr-4 py-3 bg-white border ${errors.email ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-200 focus:border-indigo-500'} rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm placeholder:text-slate-400`} />
                                </div>
                                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                            </div>
                            <div>
                                <label htmlFor="new-password" className="block text-sm font-medium text-slate-700 mb-1.5">New Password <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input id="new-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); clearError('password'); }} placeholder="Enter new password" required className={`w-full pl-11 pr-12 py-3 bg-white border ${errors.password ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-200 focus:border-indigo-500'} rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm placeholder:text-slate-400`} />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                            </div>
                            <div>
                                <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-700 mb-1.5">Confirm New Password <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input id="confirm-password" type={showPassword ? 'text' : 'password'} value={passwordConfirmation} onChange={(e) => { setPasswordConfirmation(e.target.value); clearError('password_confirmation'); }} placeholder="Confirm your new password" required className={`w-full pl-11 pr-12 py-3 bg-white border ${errors.password_confirmation ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-200 focus:border-indigo-500'} rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm placeholder:text-slate-400`} />
                                </div>
                                {errors.password_confirmation && <p className="text-xs text-red-500 mt-1">{errors.password_confirmation}</p>}
                            </div>
                            
                            <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 transition-all shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed group">
                                {isLoading ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>Resetting...</> : <>Reset Password<ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" /></>}
                            </button>
                            
                            <div className="text-center mt-4">
                                <button type="button" onClick={() => { setIsResetPasswordMode(false); setIsForgotPasswordMode(false); setError(''); }} className="text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors">
                                    Back to Login
                                </button>
                            </div>
                        </form>
                    ) : isForgotPasswordMode ? (
                        <form onSubmit={handleForgotPassword} className="space-y-5">
                            {forgotPasswordStatus && (
                                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-700">
                                    {forgotPasswordStatus}
                                </div>
                            )}
                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}
                            <div>
                                <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        id="reset-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                                        placeholder="admin@edusphere.edu"
                                        required
                                        className={`w-full pl-11 pr-4 py-3 bg-white border ${errors.email ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-200 focus:border-indigo-500'} rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm placeholder:text-slate-400`}
                                    />
                                </div>
                                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                            </div>
                            
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 transition-all shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed group"
                            >
                                {isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        Send Reset Link
                                        <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                            
                            <div className="text-center mt-4 space-y-2">
                                <button type="button" onClick={() => { setIsForgotPasswordMode(false); setIsResetPasswordMode(true); setError(''); setForgotPasswordStatus(''); }} className="block w-full text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
                                    Already have a reset token?
                                </button>
                                <button type="button" onClick={() => { setIsForgotPasswordMode(false); setError(''); setForgotPasswordStatus(''); }} className="block w-full text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors">
                                    Back to Login
                                </button>
                            </div>
                        </form>
                    ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Login Form */}
                        {/* Status Messages */}
                        {forgotPasswordStatus && !isForgotPasswordMode && !isResetPasswordMode && (
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-700">
                                {forgotPasswordStatus}
                            </div>
                        )}
                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}
                        {/* Email Field */}
                        <div>
                            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    id="login-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                                    placeholder="admin@edusphere.edu"
                                    required
                                    className={`w-full pl-11 pr-4 py-3 bg-white border ${errors.email ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-200 focus:border-indigo-500'} rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm placeholder:text-slate-400`}
                                />
                            </div>
                            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                        </div>

                        {/* Password Field */}
                        <div>
                            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                                Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => { setPassword(e.target.value); clearError('password'); }}
                                    placeholder="Enter your password"
                                    required
                                    className={`w-full pl-11 pr-12 py-3 bg-white border ${errors.password ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-200 focus:border-indigo-500'} rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm placeholder:text-slate-400`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                        </div>

                        {/* Remember & Forgot Row */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                />
                                <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">Remember me</span>
                            </label>
                            <button type="button" onClick={() => { setIsResetPasswordMode(true); setError(''); }} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
                                Forgot password?
                            </button>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 transition-all shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed group"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    <LogIn size={18} />
                                    Sign In
                                    <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                    )}

                    {/* Divider */}
                    <div className="mt-8 flex items-center gap-3">
                        <div className="flex-1 h-px bg-slate-200"></div>
                        <span className="text-xs text-slate-400 uppercase tracking-wider">Secure Access</span>
                        <div className="flex-1 h-px bg-slate-200"></div>
                    </div>

                    {/* Security Info */}
                    <div className="mt-6 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Lock size={14} className="text-emerald-600" />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-slate-700">Enterprise-Grade Security</div>
                                <p className="text-xs text-slate-500 mt-0.5">Your session is encrypted end-to-end. Unauthorized access attempts are logged and monitored.</p>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <p className="text-center text-xs text-slate-400 mt-8">
                        Need help? Contact <a href="mailto:support@toka.edu" className="text-indigo-600 hover:underline">support@edusphere.edu</a>
                    </p>
                </div>
            </div>
        </div>
    );
}
