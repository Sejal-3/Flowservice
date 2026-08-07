'use client';

interface WhatsAppButtonProps {
  phone: string;
  message: string;
  label?: string;
  className?: string;
}

export function WhatsAppButton({
  phone,
  message,
  label = 'WhatsApp',
  className = 'bg-emerald-600 hover:bg-emerald-700 text-white',
}: WhatsAppButtonProps) {
  // Format phone number to clean digits string (e.g. +91 98765 43210 -> 919876543210)
  const cleanPhone = phone.replace(/\D/g, '');
  const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded text-xs font-semibold shadow-xs transition ${className}`}
    >
      <span>💬</span>
      <span>{label}</span>
    </a>
  );
}
