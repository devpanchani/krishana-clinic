// ─── Shared TypeScript Types ──────────────────────────────────────────────────
// Used across frontend components and API response types

export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN';
export type DoshaType = 'VATA' | 'PITTA' | 'KAPHA' | 'TRIDOSHIC' | 'UNKNOWN';
export type OrderStatus = 'PENDING_VERIFICATION' | 'PAID' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type AppointmentType = 'ONLINE' | 'OFFLINE';
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface User {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  role: Role;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface HealthProfile {
  id: string;
  userId: string;
  age?: number;
  gender?: string;
  bodyType?: string;
  existingConditions?: string;
  allergies?: string;
  currentMedications?: string;
  dominantDosha: DoshaType;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  ingredients?: string;
  benefits?: string;
  dosageInstructions?: string;
  price: number;
  discountPrice?: number;
  imageUrls: string[];
  category: string;
  doshaType: DoshaType;
  inventoryCount: number;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  status: OrderStatus;
  utrNumber: string;
  paymentScreenshotUrl: string;
  paymentSubmittedAt: string;
  verifiedAt?: string;
  trackingId?: string;
  items: OrderItem[];
  address?: Address;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  priceAtTime: number;
  product: Product;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  type: AppointmentType;
  status: AppointmentStatus;
  meetingLink?: string;
  tokenNumber?: number;
  cancellationReason?: string;
  patient?: User;
  doctor?: User;
  consultation?: Consultation;
  createdAt: string;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  label: string;
  available: boolean;
}

export interface Consultation {
  id: string;
  appointmentId: string;
  symptoms: string;
  durationOfSymptoms?: string;
  currentMedicines?: string;
  diagnosis: string;
  prescribedMedicines: PrescribedMedicine[];
  doctorNotes?: string;
  prescriptionPdfUrl?: string;
  followUpDate?: string;
  createdAt: string;
}

export interface PrescribedMedicine {
  name: string;
  dosage: string;
  duration: string;
  timing: string;
}

export interface DoshaResult {
  id: string;
  userId: string;
  vataScore: number;
  pittaScore: number;
  kaphaScore: number;
  dominantDosha: DoshaType;
  createdAt: string;
}

// ─── API Response Shapes ──────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
