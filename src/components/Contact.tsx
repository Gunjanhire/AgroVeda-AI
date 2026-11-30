import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  Languages,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Contact: React.FC = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    state: 'Punjab',
    crop: 'Wheat',
    acreage: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 500);
  };

  return (
    <section id="contact" className="py-24 lg:py-28 bg-white dark:bg-[#0F221A] border-t border-[#315B3B]/10 dark:border-[#9CAF88]/15 relative transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-widest uppercase text-[#315B3B] dark:text-[#C5EF45] block mb-3">
              {t.contact.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight leading-[1.12] text-balance">
              {t.contact.headingStart}{' '}
              <span className="font-serif italic font-normal text-[#315B3B] dark:text-[#9CAF88]">
                {t.contact.headingAccent}
              </span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#5B6777] dark:text-[#D5E0D6]/85 max-w-md leading-relaxed">
            {t.contact.subheading}
          </p>
        </div>

        {/* Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Direct Contact Info */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="bg-[#F7F5EF] dark:bg-[#142B20] rounded-3xl p-7 sm:p-8 border border-[#9CAF88]/30 dark:border-[#9CAF88]/20 flex-1">
              <h3 className="text-xl font-bold text-[#153226] dark:text-[#F7F5EF] mb-6">
                {t.contact.channelsTitle}
              </h3>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 flex items-center justify-center shrink-0 text-[#315B3B] dark:text-[#C5EF45]">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#5B6777] dark:text-[#9CAF88] uppercase tracking-wider">
                      {t.contact.helplineLabel}
                    </div>
                    <div className="text-base font-bold text-[#153226] dark:text-[#F7F5EF] mt-0.5 tabular-nums">
                      1800-180-AGRO (5747)
                    </div>
                    <div className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/75 mt-0.5">
                      {t.contact.helplineHours}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 flex items-center justify-center shrink-0 text-[#315B3B] dark:text-[#C5EF45]">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#5B6777] dark:text-[#9CAF88] uppercase tracking-wider">
                      {t.contact.emailLabel}
                    </div>
                    <div className="text-base font-bold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                      support@agroveda.ai
                    </div>
                    <div className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/75 mt-0.5">
                      {t.contact.emailSub}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 flex items-center justify-center shrink-0 text-[#315B3B] dark:text-[#C5EF45]">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#5B6777] dark:text-[#9CAF88] uppercase tracking-wider">
                      {t.contact.centerLabel}
                    </div>
                    <div className="text-base font-bold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                      {t.contact.centerName}
                    </div>
                    <div className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/75 mt-0.5">
                      {t.contact.centerAddress}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Regional Language Note */}
            <div className="bg-[#315B3B] text-white rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-2.5">
                <Languages className="w-5 h-5 text-[#C5EF45]" />
                <h4 className="text-base font-bold">{t.contact.multilingualTitle}</h4>
              </div>
              <p className="text-sm text-white/85 leading-relaxed">
                {t.contact.multilingualDesc}
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Advisory Form */}
          <div className="lg:col-span-7 flex">
            <div className="w-full bg-[#F7F5EF] dark:bg-[#142B20] rounded-3xl p-7 sm:p-10 border border-[#9CAF88]/30 dark:border-[#9CAF88]/20 card-soft-shadow flex flex-col justify-center">
              {submitted ? (
                <div className="text-center py-10">
                  <div className="w-14 h-14 rounded-full bg-[#C5EF45] text-[#153226] flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#153226] dark:text-[#F7F5EF]">
                    {t.contact.receivedTitle}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#2D3748] dark:text-[#D5E0D6] max-w-md mx-auto leading-relaxed">
                    {t.contact.receivedDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        fullName: '',
                        phone: '',
                        state: 'Punjab',
                        crop: 'Wheat',
                        acreage: '',
                        message: '',
                      });
                    }}
                    className="mt-6 px-6 py-2.5 rounded-full bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] font-semibold text-xs transition-colors cursor-pointer"
                  >
                    {t.contact.anotherQueryBtn}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h3 className="text-2xl font-bold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                      {t.contact.formTitle}
                    </h3>
                    <p className="text-sm text-[#5B6777] dark:text-[#9CAF88] mt-1">
                      {t.contact.formSubtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                        {t.contact.fullName}
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="e.g. Gurdeep Singh"
                        className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/35 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45] transition-all text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                        {t.contact.mobileNumber}
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/35 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45] transition-all text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                        {t.contact.state}
                      </label>
                      <select
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/35 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45] transition-all text-sm"
                      >
                        <option value="Punjab">Punjab</option>
                        <option value="Haryana">Haryana</option>
                        <option value="Uttar Pradesh">Uttar Pradesh</option>
                        <option value="Madhya Pradesh">Madhya Pradesh</option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Rajasthan">Rajasthan</option>
                        <option value="Gujarat">Gujarat</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Andhra Pradesh">Andhra Pradesh</option>
                        <option value="Telangana">Telangana</option>
                        <option value="Other">Other Region</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                        {t.contact.primaryCrop}
                      </label>
                      <select
                        value={formData.crop}
                        onChange={(e) => setFormData({ ...formData, crop: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/35 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45] transition-all text-sm"
                      >
                        <option value="Wheat">Wheat</option>
                        <option value="Paddy / Rice">Paddy / Rice</option>
                        <option value="Cotton">Cotton</option>
                        <option value="Mustard">Mustard</option>
                        <option value="Sugarcane">Sugarcane</option>
                        <option value="Soybean">Soybean</option>
                        <option value="Pulses">Pulses</option>
                        <option value="Vegetables">Vegetables / Fruits</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                        {t.contact.landArea}
                      </label>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        placeholder="e.g. 5"
                        value={formData.acreage}
                        onChange={(e) => setFormData({ ...formData, acreage: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/35 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45] transition-all text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                      {t.contact.messageLabel}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={t.contact.messagePlaceholder}
                      className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/35 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45] transition-all text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-full bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>{t.contact.submitBtn}</span>
                        <Send className="w-4 h-4 text-[#C5EF45] dark:text-[#153226]" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
