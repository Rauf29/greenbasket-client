export interface PasswordRuleResult {
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  isValid: boolean;
  errors: string[];
}

export function checkPasswordStrength(password: string): PasswordRuleResult {
  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  const errors: string[] = [];
  if (!hasMinLength) errors.push("Password must be at least 6 characters long.");
  if (!hasUppercase) errors.push("Password must contain at least one uppercase letter.");
  if (!hasLowercase) errors.push("Password must contain at least one lowercase letter.");

  return {
    hasMinLength,
    hasUppercase,
    hasLowercase,
    isValid: hasMinLength && hasUppercase && hasLowercase,
    errors,
  };
}
