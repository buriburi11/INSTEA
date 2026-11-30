// Password requirements for employee accounts, shared by account creation (INST-394)
// and password reset (INST-396) so both always use the same rules.

export const employeePasswordRules = Object.freeze([
  { id: 'minLength', label: 'At least 12 characters', test: (password) => password.length >= 12 },
  { id: 'hasUppercase', label: 'One uppercase letter', test: (password) => /[A-Z]/.test(password) },
  { id: 'hasLowercase', label: 'One lowercase letter', test: (password) => /[a-z]/.test(password) },
  { id: 'hasNumber', label: 'One number', test: (password) => /[0-9]/.test(password) },
  { id: 'hasSpecialCharacter', label: 'One special character', test: (password) => /[^A-Za-z0-9\s]/.test(password) },
])

// { minLength: true, hasUppercase: false, ... } for the given password
export function checkEmployeePassword(password) {
  return Object.fromEntries(employeePasswordRules.map((rule) => [rule.id, rule.test(password)]))
}

export function isEmployeePasswordValid(password) {
  return employeePasswordRules.every((rule) => rule.test(password))
}
