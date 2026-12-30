export type ApiMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: ApiMeta;
};

export type Role = "CUSTOMER" | "OPERATOR" | "ADMIN";

export type ImageAsset = { url: string; publicId: string };

export type AppUser = {
  _id: string;
  authUserId: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatar?: ImageAsset;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type WasteCategory = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: ImageAsset;
  acceptedExamples: string[];
  pricePerKg: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
};

export type ServiceArea = {
  _id: string;
  name: string;
  city: string;
  district: string;
  description?: string;
  status: "ACTIVE" | "INACTIVE";
};

export type RequestItem = {
  categoryId: string;
  categoryNameSnapshot: string;
  unitPriceSnapshot: number;
  estimatedWeightKg: number;
  actualWeightKg?: number;
  description?: string;
  wasteImage?: ImageAsset;
};

export type CollectionRequest = {
  _id: string;
  requestNumber: string;
  customerId: string;
  operatorId?: string;
  serviceAreaId: string;
  items: RequestItem[];
  pickup: {
    address: string;
    preferredDate: string;
    preferredTimeSlot: "MORNING" | "AFTERNOON" | "EVENING";
    scheduledDate?: string;
    scheduledTimeSlot?: "MORNING" | "AFTERNOON" | "EVENING";
    instructions?: string;
  };
  estimatedFee: number;
  finalFee?: number;
  currency: string;
  requestStatus: string;
  paymentStatus: string;
  rejectionReason?: string;
  collection?: {
    collectedAt?: string;
    notes?: string;
    proofImages?: ImageAsset[];
    recordedBy?: string;
  };
  createdAt: string;
  updatedAt: string;
};

export type Payment = {
  _id: string;
  requestId: string;
  customerId: string;
  provider: "SSLCOMMERZ" | "STRIPE";
  transactionId: string;
  providerTransactionId?: string;
  amount: number;
  currency: string;
  status: "INITIATED" | "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  verificationStatus: "UNVERIFIED" | "VERIFIED" | "REJECTED";
  paidAt?: string;
  failureReason?: string;
  createdAt: string;
};

export type RecyclingRecord = {
  _id: string;
  requestId: string;
  operatorId: string;
  categoryId: string;
  categoryNameSnapshot: string;
  collectedWeightKg: number;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
  recyclingCenter?: string;
  notes?: string;
  status: "PENDING" | "PROCESSED";
  processedAt?: string;
  createdAt: string;
};

export type AppNotification = {
  _id: string;
  type: string;
  title: string;
  message: string;
  resourceType?: string;
  resourceId?: string;
  isRead: boolean;
  createdAt: string;
};
