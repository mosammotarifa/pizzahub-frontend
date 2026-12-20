export interface Address {
  id: string;
  userId?: string;
  label?: string | null;
  recipientName?: string | null;
  phone?: string | null;
  street: string;
  apartment?: string | null;
  city: string;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  instructions?: string | null;
  isDefault: boolean;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAddressPayload {
  label?: string;
  recipientName?: string;
  phone?: string;
  street: string;
  apartment?: string;
  city: string;
  state?: string;
  postalCode?: string;
  country?: string;
  instructions?: string;
  isDefault?: boolean;
}

export type UpdateAddressPayload = Partial<CreateAddressPayload>;
