function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  // Standard email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateName(name) {
  if (!name || typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length >= 20 && trimmed.length <= 60;
}

function validateAddress(address) {
  if (address === undefined || address === null || typeof address !== 'string') return false;
  const trimmed = address.trim();
  return trimmed.length > 0 && trimmed.length <= 400;
}

function validatePassword(password) {
  if (!password || typeof password !== 'string') return false;
  // 8-16 characters
  if (password.length < 8 || password.length > 16) return false;
  // At least one uppercase letter
  const hasUppercase = /[A-Z]/.test(password);
  // At least one special character (non-alphanumeric)
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  
  return hasUppercase && hasSpecial;
}

function validateUserData({ name, email, password, address }) {
  const errors = [];
  if (!validateName(name)) {
    errors.push('Name must be between 20 and 60 characters long.');
  }
  if (!validateEmail(email)) {
    errors.push('Must follow standard email validation rules.');
  }
  if (password !== undefined && !validatePassword(password)) {
    errors.push('Password must be 8-16 characters, including at least one uppercase letter and one special character.');
  }
  if (!validateAddress(address)) {
    errors.push('Address must not be empty and must be maximum 400 characters.');
  }
  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateEmail,
  validateName,
  validateAddress,
  validatePassword,
  validateUserData,
};
