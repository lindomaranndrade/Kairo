/* API pública da feature de autenticação */
export { LoginForm } from './components/LoginForm';
export type { LoginFormProps } from './components/LoginForm';
export { BrandPanel } from './components/BrandPanel';
export { authService, AUTH_ENDPOINTS } from './services/authService';
export type { AuthSession, AuthenticatedUser, LoginRequestDTO, LoginResponseDTO } from './types/auth.types';
