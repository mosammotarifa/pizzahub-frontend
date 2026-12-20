import { API_ENDPOINTS } from "@/config/api";
import { apiClient } from "@/lib/api-client";
import type {
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/types/address.types";

export const addressService = {
  create(payload: CreateAddressPayload) {
    return apiClient.post<Address>(API_ENDPOINTS.ADDRESSES.BASE, payload);
  },

  getMyAddresses() {
    return apiClient.get<Address[]>(API_ENDPOINTS.ADDRESSES.MY);
  },

  getMyDeletedAddresses() {
    return apiClient.get<Address[]>(API_ENDPOINTS.ADDRESSES.MY_DELETED);
  },

  getById(id: string) {
    return apiClient.get<Address>(API_ENDPOINTS.ADDRESSES.BY_ID(id));
  },

  update(id: string, payload: UpdateAddressPayload) {
    return apiClient.patch<Address>(API_ENDPOINTS.ADDRESSES.BY_ID(id), payload);
  },

  setDefault(id: string) {
    return apiClient.patch<Address>(API_ENDPOINTS.ADDRESSES.DEFAULT(id));
  },

  softDelete(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.ADDRESSES.BY_ID(id));
  },

  restore(id: string) {
    return apiClient.patch<Address>(API_ENDPOINTS.ADDRESSES.RESTORE(id));
  },

  permanentlyDelete(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.ADDRESSES.PERMANENT(id));
  },
};
