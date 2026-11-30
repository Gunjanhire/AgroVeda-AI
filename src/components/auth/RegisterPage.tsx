import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  ShieldCheck,
  Wheat,
  Check
} from 'lucide-react';
import authFarmerImg from '../../assets/images/auth_farmer_working_1794468002349.jpg';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../BrandLogo';

interface RegisterPageProps {
  onNavigateLogin: () => void;
  onNavigateHome: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigateLogin, onNavigateHome }) => {
  const { signUpWithEmail, signInWithGoogle, authError, clearAuthError } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [confirmationNotice, setConfirmationNotice] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    mobile?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});

  const validate = () => {
    const errs: typeof errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!formData.fullName.trim()) {
      errs.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    const cleanPhone = formData.mobile.replace(/\D/g, '');
    if (!cleanPhone) {
      errs.mobile = 'Mobile number is required';
    } else if (!phoneRegex.test(cleanPhone)) {
      errs.mobile = 'Enter a valid 10-digit Indian mobile number';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errs.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    if (!agreeTerms) {
      errs.terms = 'Please accept the farmer pledge & terms';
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
    const { error, needsEmailConfirmation } = await signUpWithEmail(
      formData.email,
      formData.password,
      formData.fullName,
      formData.mobile
    );
    setLoading(false);

    if (error) {
      setGeneralError(error.message);
    } else if (needsEmailConfirmation) {
      setConfirmationNotice(true);
    } else {
      window.location.hash = 'dashboard';
    }
  };

  const handleGoogleSignUp = async () => {
    setGeneralError(null);
    clearAuthError();
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setGeneralError(error.message);
      setGoogleLoading(false);
    }
  };

  // Password strength helper
  const getPasswordStrength = () => {
    const p = formData.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#0B1913] flex flex-col justify-center py-6 sm:py-10 transition-colors duration-200">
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
        <div className="bg-white dark:bg-[#142B20] rounded-3xl overflow-hidden border border-[#9CAF88]/30 dark:border-[#9CAF88]/20 shadow-xl grid grid-cols-1 lg:grid-cols-12 min-h-[700px]">
          
          {/* Left Side: Realistic Photograph of Indian Farmer in Green Field */}
          <div className="lg:col-span-5 relative hidden lg:block overflow-hidden bg-[#153226]">
            <img
              src={authFarmerImg}
              alt="Indian farmer tending to vibrant green crops in rural agricultural fields during morning sunlight"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.04]"
            />
            {/* Atmospheric gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/95 via-[#153226]/40 to-transparent" />

            {/* In-photo branding & farmer benefits */}
            <div className="absolute top-8 left-8 right-8">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold">
                <Wheat className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span>Smarter Farming. Better Tomorrow.</span>
              </span>
            </div>

            <div className="absolute bottom-8 left-8 right-8 text-white">
              <div className="text-xs uppercase tracking-wider text-[#C5EF45] font-bold mb-1">
                Farmer Workspace
              </div>
              <h2 className="text-2xl font-bold leading-snug tracking-tight text-white mb-2">
                Smart Agriculture for a{' '}
                <span className="font-serif italic font-normal">Better Tomorrow</span>
              </h2>
              
              <ul className="mt-4 space-y-2 text-xs text-white/85">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C5EF45] shrink-0" />
                  <span>Soil laboratory analysis and test booking</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C5EF45] shrink-0" />
                  <span>7-day Open-Meteo village weather intelligence</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C5EF45] shrink-0" />
                  <span>Private farm profile protected with row-level security</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Side: Registration Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white dark:bg-[#142B20]">
            <div className="max-w-md w-full mx-auto">
              
              {/* Header */}
              <div className="mb-6">
                <BrandLogo variant="light" size="md" showTagline className="mb-3" />
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight mt-2">
                  Create Your Account
                </h1>
                <p className="text-sm text-[#2D3748] dark:text-[#D5E0D6] mt-1">
                  Begin your journey toward data-driven, sustainable agriculture.
                </p>
              </div>

              {/* General Error Banner */}
              {(generalError || authError) && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300 animate-in fade-in duration-200">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                  <span className="leading-snug">{generalError || authError}</span>
                </div>
              )}

              {/* Confirmation Notice Screen */}
              {confirmationNotice ? (
                <div className="p-6 rounded-2xl bg-[#9CAF88]/15 border border-[#9CAF88]/40 text-center animate-in fade-in duration-300">
                  <div className="w-12 h-12 rounded-full bg-[#153226] text-white flex items-center justify-center mx-auto mb-3">
                    <Mail className="w-6 h-6 text-[#9CAF88]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF]">
                    Check Your Email
                  </h3>
                  <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] mt-1.5 leading-relaxed">
                    We sent a confirmation link to <span className="font-semibold">{formData.email}</span>. Click the link in your email to activate your AgroVeda account.
                  </p>
                  <div className="mt-5 flex flex-col gap-2">
                    <button
                      onClick={onNavigateLogin}
                      className="w-full py-2.5 bg-[#E8412C] hover:bg-[#D43420] text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer"
                    >
                      Proceed to Sign In
                    </button>
                    <button
                      onClick={onNavigateHome}
                      className="w-full py-2.5 bg-white dark:bg-[#0B1913] border border-[#9CAF88]/40 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3A2C] text-[#153226] dark:text-[#F7F5EF] font-semibold rounded-xl text-sm transition-colors cursor-pointer"
                    >
                      Return to Landing Page
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Google OAuth Button */}
                  <button
                    type="button"
                    onClick={handleGoogleSignUp}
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
                        <span>Sign up with Google</span>
                      </>
                    )}
                  </button>

                  {/* Divider */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#9CAF88]/20" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-white dark:bg-[#142B20] px-3 text-[#5B6777] dark:text-[#9CAF88]">or register with email</span>
                    </div>
                  </div>

                  {/* Registration Form */}
                  <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                    
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1">
                        Full Name *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => {
                            setFormData({ ...formData, fullName: e.target.value });
                            if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                          }}
                          placeholder="e.g. Ramesh Patel"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 transition-all ${
                            errors.fullName
                              ? 'border-red-500 focus:ring-red-400 bg-red-50/20'
                              : 'border-[#9CAF88]/30 dark:border-[#9CAF88]/25 focus:ring-[#9CAF88] focus:bg-white dark:focus:bg-[#0B1913]'
                          }`}
                        />
                      </div>
                      {errors.fullName && (
                        <p className="flex items-center gap-1 text-xs text-red-600 mt-1 font-medium">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{errors.fullName}</span>
                        </p>
                      )}
                    </div>

                    {/* Email & Mobile 2-col on tablet/desktop */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Email */}
                      <div>
                        <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1">
                          Email Address *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                            <Mail className="w-4 h-4" />
                          </div>
                          <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => {
                              setFormData({ ...formData, email: e.target.value });
                              if (errors.email) setErrors({ ...errors, email: undefined });
                            }}
                            placeholder="farmer@agroveda.ai"
                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 transition-all ${
                              errors.email
                                ? 'border-red-500 focus:ring-red-400 bg-red-50/20'
                                : 'border-[#9CAF88]/30 dark:border-[#9CAF88]/25 focus:ring-[#9CAF88] focus:bg-white dark:focus:bg-[#0B1913]'
                            }`}
                          />
                        </div>
                        {errors.email && (
                          <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>

                      {/* Mobile Number */}
                      <div>
                        <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1">
                          Mobile Number *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88] text-xs font-semibold">
                            +91
                          </div>
                          <input
                            type="tel"
                            maxLength={10}
                            value={formData.mobile}
                            onChange={(e) => {
                              setFormData({ ...formData, mobile: e.target.value });
                              if (errors.mobile) setErrors({ ...errors, mobile: undefined });
                            }}
                            placeholder="98765 43210"
                            className={`w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 transition-all ${
                              errors.mobile
                                ? 'border-red-500 focus:ring-red-400 bg-red-50/20'
                                : 'border-[#9CAF88]/30 dark:border-[#9CAF88]/25 focus:ring-[#9CAF88] focus:bg-white dark:focus:bg-[#0B1913]'
                            }`}
                          />
                        </div>
                        {errors.mobile && (
                          <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{errors.mobile}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Password & Confirm Password */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Password */}
                      <div>
                        <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1">
                          Password *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                            <Lock className="w-4 h-4" />
                          </div>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={formData.password}
                            onChange={(e) => {
                              setFormData({ ...formData, password: e.target.value });
                              if (errors.password) setErrors({ ...errors, password: undefined });
                            }}
                            placeholder="At least 8 chars"
                            className={`w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 transition-all ${
                              errors.password
                                ? 'border-red-500 focus:ring-red-400 bg-red-50/20'
                                : 'border-[#9CAF88]/30 dark:border-[#9CAF88]/25 focus:ring-[#9CAF88] focus:bg-white dark:focus:bg-[#0B1913]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {errors.password && (
                          <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{errors.password}</span>
                          </p>
                        )}
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1">
                          Confirm Password *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                            <Lock className="w-4 h-4" />
                          </div>
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={formData.confirmPassword}
                            onChange={(e) => {
                              setFormData({ ...formData, confirmPassword: e.target.value });
                              if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
                            }}
                            placeholder="Repeat password"
                            className={`w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 transition-all ${
                              errors.confirmPassword
                                ? 'border-red-500 focus:ring-red-400 bg-red-50/20'
                                : 'border-[#9CAF88]/30 dark:border-[#9CAF88]/25 focus:ring-[#9CAF88] focus:bg-white dark:focus:bg-[#0B1913]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] cursor-pointer"
                          >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {errors.confirmPassword && (
                          <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{errors.confirmPassword}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Password Strength Indicator */}
                    {formData.password && (
                      <div className="space-y-1 pt-0.5">
                        <div className="flex items-center justify-between text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                          <span>Password strength</span>
                          <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                            {strength <= 1 ? 'Weak' : strength <= 3 ? 'Medium' : 'Strong'}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5 h-1.5">
                          <div className={`rounded-full ${strength >= 1 ? 'bg-orange-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                          <div className={`rounded-full ${strength >= 2 ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                          <div className={`rounded-full ${strength >= 3 ? 'bg-[#9CAF88]' : 'bg-slate-200 dark:bg-slate-700'}`} />
                          <div className={`rounded-full ${strength >= 4 ? 'bg-[#153226] dark:bg-[#C5EF45]' : 'bg-slate-200 dark:bg-slate-700'}`} />
                        </div>
                      </div>
                    )}

                    {/* Agree to Terms Checkbox */}
                    <div className="pt-1">
                      <label className="flex items-start gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={agreeTerms}
                          onChange={(e) => {
                            setAgreeTerms(e.target.checked);
                            if (errors.terms) setErrors({ ...errors, terms: undefined });
                          }}
                          className="w-4 h-4 mt-0.5 rounded border-[#9CAF88] text-[#E8412C] focus:ring-[#9CAF88] accent-[#E8412C]"
                        />
                        <span className="text-xs text-[#2D3748] dark:text-[#D5E0D6] leading-tight">
                          I agree to the <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">AgroVeda Advisory Terms</span> and understand that AgroVeda AI prioritizes sustainable and data-backed farming practices.
                        </span>
                      </label>
                      {errors.terms && (
                        <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{errors.terms}</span>
                        </p>
                      )}
                    </div>

                    {/* Create Account Primary Button */}
                    <button
                      type="submit"
                      disabled={loading || googleLoading}
                      className="w-full mt-2 py-3.5 px-6 text-sm font-bold text-[#153226] bg-[#C5EF45] hover:bg-[#B4DF32] active:scale-[0.98] rounded-full shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-[#153226] border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Create Account</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    {/* Link to Login */}
                    <div className="pt-3 text-center border-t border-[#9CAF88]/20 text-xs text-[#5B6777] dark:text-[#9CAF88]">
                      <span>Already have an AgroVeda account? </span>
                      <button
                        type="button"
                        onClick={onNavigateLogin}
                        className="text-[#E8412C] hover:text-[#D43420] font-bold hover:underline cursor-pointer ml-1"
                      >
                        Sign In here
                      </button>
                    </div>

                    {/* Trust footer */}
                    <div className="flex items-center justify-center gap-2 text-[11px] text-[#5B6777] dark:text-[#9CAF88] pt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#9CAF88]" />
                      <span>Free Farmer Membership · Zero Hidden Charges</span>
                    </div>

                  </form>
                </>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
