'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/shared/Navbar';
import HeroSection from '@/components/shared/HeroSection';
import ServicesSection from '@/components/shared/ServicesSection';
import AboutClinic from '@/components/shared/AboutClinic';
import FeaturedProducts from '@/components/shared/FeaturedProducts';
import TestimonialsSection from '@/components/shared/TestimonialsSection';
import CTASection from '@/components/shared/CTASection';
import Footer from '@/components/shared/Footer';
import { useAuthStore } from '@/store/useAuthStore';
import PatientDashboard from '@/components/patient/PatientDashboard';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isAuthenticated && user) {
      if (user.role === 'DOCTOR' || user.role === 'ADMIN') {
        router.replace('/dashboard');
      }
    }
  }, [isAuthenticated, user, router]);

  // Prevent flicker before hydration
  if (!mounted) return null;

  // Prevent flicker while redirecting doctors
  if (isAuthenticated && user && (user.role === 'DOCTOR' || user.role === 'ADMIN')) return null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory">
        {isAuthenticated ? (
          <PatientDashboard />
        ) : (
          <>
            <HeroSection />
            <ServicesSection />
            <AboutClinic />
            <FeaturedProducts />
            <TestimonialsSection />
            <CTASection />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
