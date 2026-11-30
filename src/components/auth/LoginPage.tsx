import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  ShieldCheck,
  Wheat
} from 'lucide-react';
import authFarmerImg from '../../assets/images/auth_farmer_working_1794468002349.jpg';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { BrandLogo } from '../BrandLogo';

interface LoginPageProps {
  onNavigateRegister: () => void;
  onNavigateHome: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigateRegister, onNavigateHome }) => {
  const { signInWithEmail, signInWithGoogle, authError, clearAuthError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  
  // Forgot password sub-state
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const validate = () => {
    const errs: { email?: string; password?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!emailRegex.test(email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    clearAuthError();
    if (!validate()) return;

    setLoading(true);
    const { error } = await signInWithEmail(email, password);
    setLoading(false);

    if (error) {
      setGeneralError(error.message);
    } else {
      window.location.hash = 'dashboard';
    }
  };

  const handleGoogleSignIn = async () => {
    setGeneralError(null);
    clearAuthError();
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setGeneralError(error.message);
      setGoogleLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    if (!forgotEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) {
      setForgotError('Please enter a valid email address');
      return;
    }

    setForgotLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo: window.location.origin,
      });

      setForgotLoading(false);
      if (error) {
        setForgotError(error.message);
      } else {
        setForgotSubmitted(true);
      }
    } catch (err: any) {
      setForgotLoading(false);
      setForgotError(err?.message || 'Failed to send reset link');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#0B1913] flex flex-col justify-center transition-colors duration-200">
      <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Navigation Bar / Return to Home */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#153226] dark:text-[#F7F5EF] hover:text-[#0D2018] dark:hover:text-[#C5EF45] px-3 py-2 rounded-xl hover:bg-[#9CAF88]/15 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="flex items-center"
          >
            <BrandLogo variant="light" size="sm" />
          </a>
        </div>

        {/* Split Screen Container */}
        <div className="bg-white dark:bg-[#142B20] rounded-3xl overflow-hidden border border-[#9CAF88]/30 dark:border-[#9CAF88]/20 shadow-xl grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
          
          {/* Left Side: Realistic Photograph of Indian Farmer in Field */}
          <div className="lg:col-span-5 relative hidden lg:block overflow-hidden bg-[#153226]">
            <img
              src={authFarmerImg}
              alt="Indian farmer tending to vibrant green crops in rural agricultural fields during morning sunlight"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.04]"
            />
            {/* Atmospheric gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/95 via-[#153226]/40 to-transparent" />

            {/* In-photo branding & agrarian social proof */}
            <div className="absolute top-8 left-8 right-8">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold">
                <Wheat className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span>Smarter Farming. Better Tomorrow.</span>
              </span>
            </div>

            <div className="absolute bottom-8 left-8 right-8 text-white">
              <div className="text-xs uppercase tracking-wider text-[#C5EF45] font-bold mb-1">
                AgroVeda AI Platform
              </div>
              <h2 className="text-2xl font-bold leading-snug tracking-tight text-white mb-2">
                Smart Agriculture for a{' '}
                <span className="font-serif italic font-normal">Better Tomorrow</span>
              </h2>
              <p className="text-xs text-white/80 leading-relaxed">
                Access your soil laboratory diagnostics, real-time village weather forecast, and personalized farm profile in one secure portal.
              </p>
              
              <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap items-center gap-3 text-xs text-white/75">
                <span>Soil Health Analysis</span>
                <span aria-hidden="true">·</span>
                <span>Weather Intelligence</span>
                <span aria-hidden="true">·</span>
                <span>Crop Advisory</span>
              </div>
            </div>
          </div>

          {/* Right Side: Login Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white dark:bg-[#142B20]">
            <div className="max-w-md w-full mx-auto">
              
              {/* Header */}
              <div className="mb-6">
                <BrandLogo variant="light" size="md" showTagline className="mb-3" />
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight mt-3">
                  Welcome Back to AgroVeda
                </h1>
                <p className="text-sm text-[#2D3748] dark:text-[#D5E0D6] mt-1.5">
                  Sign in to access your farm advisory dashboard, weather forecast, and soil health records.
                </p>
              </div>

              {/* General Error Banner */}
              {(generalError || authError) && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300 animate-in fade-in duration-200">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                  <span className="leading-snug">{generalError || authError}</span>
                </div>
              )}

              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading || googleLoading}
                className="w-full py-3 px-4 rounded-xl border border-[#9CAF88]/40 dark:border-[#9CAF88]/30 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3A2C] bg-white dark:bg-[#0B1913] text-[#153226] dark:text-[#F7F5EF] text-sm font-semibold transition-all flex items-center justify-center gap-3 cursor-pointer shadow-2xs disabled:opacity-60"
              >
                {googleLoading ? (
                  <div className="w-5 h-5 border-2 border-[#153226] dark:border-[#C5EF45] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#9CAF88]/20" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white dark:bg-[#142B20] px-3 text-[#5B6777] dark:text-[#9CAF88]">or sign in with email</span>
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                
                {/* Email Input */}
                <div>
                  <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      placeholder="farmer@agroveda.ai"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 transition-all ${
                        errors.email
                          ? 'border-red-500 focus:ring-red-400 bg-red-50/20'
                          : 'border-[#9CAF88]/30 dark:border-[#9CAF88]/25 focus:ring-[#9CAF88] focus:bg-white dark:focus:bg-[#0B1913]'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1.5 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* Password Input with Show/Hide */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider">
                      Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotPasswordOpen(true)}
                      className="text-xs text-[#E8412C] hover:text-[#D43420] font-semibold hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors({ ...errors, password: undefined });
                      }}
                      placeholder="Enter your password"
                      className={`w-full pl-10 pr-11 py-3 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 transition-all ${
                        errors.password
                          ? 'border-red-500 focus:ring-red-400 bg-red-50/20'
                          : 'border-[#9CAF88]/30 dark:border-[#9CAF88]/25 focus:ring-[#9CAF88] focus:bg-white dark:focus:bg-[#0B1913]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] transition-colors cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1.5 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.password}</span>
                    </p>
                  )}
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#9CAF88] text-[#E8412C] focus:ring-[#9CAF88] accent-[#E8412C]"
                    />
                    <span className="text-xs font-medium text-[#2D3748] dark:text-[#D5E0D6]">
                      Remember this device for 30 days
                    </span>
                  </label>
                </div>

                {/* Primary Action Login Button */}
                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full py-3.5 px-6 text-sm font-bold text-[#153226] bg-[#C5EF45] hover:bg-[#B4DF32] active:scale-[0.98] rounded-full shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-[#153226] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Link to Registration */}
                <div className="pt-4 text-center border-t border-[#9CAF88]/20 text-xs text-[#5B6777] dark:text-[#9CAF88]">
                  <span>Don't have an AgroVeda account? </span>
                  <button
                    type="button"
                    onClick={onNavigateRegister}
                    className="text-[#E8412C] hover:text-[#D43420] font-bold hover:underline cursor-pointer ml-1"
                  >
                    Register here
                  </button>
                </div>

                {/* Trust footer */}
                <div className="flex items-center justify-center gap-2 text-[11px] text-[#5B6777] dark:text-[#9CAF88] pt-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9CAF88]" />
                  <span>256-bit Encrypted · Supabase Secured Farm Data</span>
                </div>

              </form>

            </div>
          </div>

        </div>

      </div>

      {/* Forgot Password Modal */}
      {forgotPasswordOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#142B20] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 shadow-2xl relative">
            <h3 className="text-xl font-bold text-[#153226] dark:text-[#F7F5EF]">Reset Your Password</h3>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] mt-1 mb-5">
              Enter your registered email address to receive password reset instructions.
            </p>

            {forgotSubmitted ? (
              <div className="p-4 bg-[#9CAF88]/15 rounded-xl border border-[#9CAF88]/30 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#153226] dark:text-[#C5EF45] mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  Password reset link sent to {forgotEmail}
                </p>
                <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] mt-1">
                  Please check your inbox or spam folder.
                </p>
                <button
                  onClick={() => {
                    setForgotPasswordOpen(false);
                    setForgotSubmitted(false);
                    setForgotEmail('');
                  }}
                  className="mt-4 px-4 py-2 bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226] rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                {forgotError && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-xs text-red-700 dark:text-red-300 rounded-lg">
                    {forgotError}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="farmer@agroveda.ai"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 text-sm text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                  />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotPasswordOpen(false)}
                    className="py-2.5 px-4 rounded-xl border border-[#9CAF88]/30 text-xs font-semibold text-[#2D3748] dark:text-[#D5E0D6] hover:bg-slate-50 dark:hover:bg-[#1B3A2C] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex-1 py-2.5 px-4 bg-[#E8412C] hover:bg-[#D43420] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {forgotLoading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
