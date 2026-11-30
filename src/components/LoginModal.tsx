import React, { useState } from 'react';
import { X, Phone, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandLogo';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [mobile, setMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile || mobile.length < 10) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOtpSent(true);
    }, 600);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsLoggedIn(true);
    }, 600);
  };

  const handleReset = () => {
    setMobile('');
    setOtpSent(false);
    setOtp(['', '', '', '']);
    setIsLoggedIn(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#F7F5EF] dark:bg-[#0B1913] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 flex flex-col my-auto relative">
        
        {/* Header */}
        <div className="bg-white dark:bg-[#142B20] px-6 py-5 border-b border-[#9CAF88]/20 dark:border-[#9CAF88]/25 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark variant="light" size="sm" />
            <div>
              <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF]">
                AgroVeda Farmer Portal
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                Access your registered farm advisory
              </p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] hover:bg-[#9CAF88]/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-7">
          {isLoggedIn ? (
            <div className="text-center py-6 animate-in fade-in duration-200">
              <div className="w-14 h-14 rounded-full bg-[#9CAF88]/25 text-[#153226] dark:text-[#C5EF45] flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8 text-[#153226] dark:text-[#C5EF45]" />
              </div>
              <h4 className="text-xl font-bold text-[#153226] dark:text-[#F7F5EF]">
                Welcome Back to AgroVeda!
              </h4>
              <p className="text-sm text-[#2D3748] dark:text-[#D5E0D6] mt-1 max-w-xs mx-auto">
                Your farm profile for {mobile} is authenticated. (Landing page preview mode).
              </p>
              <button
                onClick={handleReset}
                className="mt-6 w-full py-2.5 bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226] font-semibold rounded-xl text-sm transition-colors cursor-pointer"
              >
                Close Login
              </button>
            </div>
          ) : !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-2">
                  Enter Mobile Number or Farmer ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88] text-sm">
                    +91
                  </div>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="98765 43210"
                    maxLength={10}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] text-sm font-medium"
                  />
                </div>
                <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] mt-1.5">
                  We'll send a 4-digit verification code to this mobile number.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || mobile.length < 10}
                className="w-full py-3 bg-[#E8412C] hover:bg-[#D43420] text-white font-semibold rounded-xl text-sm transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider">
                    Enter 4-Digit OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-xs text-[#E8412C] hover:underline"
                  >
                    Change Number
                  </button>
                </div>
                
                <div className="grid grid-cols-4 gap-3 my-2">
                  {[0, 1, 2, 3].map((index) => (
                    <input
                      key={index}
                      type="text"
                      maxLength={1}
                      value={otp[index]}
                      onChange={(e) => {
                        const newOtp = [...otp];
                        newOtp[index] = e.target.value;
                        setOtp(newOtp);
                        // Focus next input automatically
                        if (e.target.value && e.target.nextElementSibling) {
                          (e.target.nextElementSibling as HTMLInputElement).focus();
                        }
                      }}
                      className="w-full h-12 text-center text-xl font-bold bg-white dark:bg-[#142B20] border border-[#9CAF88]/40 dark:border-[#9CAF88]/30 rounded-xl text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                    />
                  ))}
                </div>
                <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] text-center mt-2">
                  Demo hint: Enter any 4 numbers to preview login
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#153226] hover:bg-[#0D2018] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] font-semibold rounded-xl text-sm transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Verify & Access Dashboard</span>
                )}
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-[#9CAF88]/20 flex items-center justify-center gap-2 text-xs text-[#5B6777] dark:text-[#9CAF88]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9CAF88]" />
            <span>Secured AgroVeda Authentication · Direct Farmer Support</span>
          </div>
        </div>

      </div>
    </div>
  );
};
