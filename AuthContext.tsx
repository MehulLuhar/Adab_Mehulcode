
// DEPRECATED: This context has been replaced by Redux + hooks/useAuth.ts
// Do not use this file.
export const AuthProvider = ({ children }) => <>{children}</>;
export const useAuth = () => { throw new Error("Use useAuth hook from hooks/ folder instead."); };
