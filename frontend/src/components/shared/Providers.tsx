'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';
import PreConsultChatbot from './PreConsultChatbot';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'your-google-client-id';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {children}
      <PreConsultChatbot />
    </GoogleOAuthProvider>
  );
}
