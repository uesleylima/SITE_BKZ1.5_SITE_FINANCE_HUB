export const whatsappService = {
  formatPhone(phone) {
    if (!phone) return '';
    // Remove non-numeric chars
    return phone.replace(/\D/g, '');
  },

  isValidPhone(phone) {
    const cleaned = this.formatPhone(phone);
    // Basic validation for Brazil numbers (10 or 11 digits)
    return cleaned.length >= 10 && cleaned.length <= 11;
  },

  getLink(phone, message) {
    const cleanedPhone = this.formatPhone(phone);
    const encodedMessage = encodeURIComponent(message);
    // Assuming Brazil code 55 if not present, but usually inputs should verify
    const fullPhone = cleanedPhone.startsWith('55') ? cleanedPhone : `55${cleanedPhone}`;
    return `https://wa.me/${fullPhone}?text=${encodedMessage}`;
  },

  openChat(phone, message) {
    const link = this.getLink(phone, message);
    window.open(link, '_blank');
  }
};