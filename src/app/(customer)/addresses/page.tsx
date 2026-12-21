"use client";

import React, { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, MapPin, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { getFriendlyErrorMessage } from "@/lib/utils";
import { addressService } from "@/services/address.service";
import type { Address } from "@/types/address.types";
import {
  addressSchema,
  type AddressFormValues,
} from "@/validators/address.validator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { PageLoader } from "@/components/ui/spinner";

export default function AddressesPage() {
  const toast = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [deletedAddresses, setDeletedAddresses] = useState<Address[]>([]);
  const [showDeleted, setShowDeleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    permanent: boolean;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
  });

  const loadAddresses = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      addressService.getMyAddresses(),
      addressService.getMyDeletedAddresses(),
    ])
      .then(([activeRes, deletedRes]) => {
        if (!active) return;
        if (activeRes.status === "fulfilled") {
          setAddresses(Array.isArray(activeRes.value) ? activeRes.value : []);
        }
        if (deletedRes.status === "fulfilled") {
          setDeletedAddresses(
            Array.isArray(deletedRes.value) ? deletedRes.value : [],
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const openCreate = () => {
    setEditing(null);
    reset({
      label: "Home",
      recipientName: "",
      phone: "",
      street: "",
      apartment: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
      instructions: "",
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditing(addr);
    reset({
      label: addr.label || "",
      recipientName: addr.recipientName || "",
      phone: addr.phone || "",
      street: addr.street,
      apartment: addr.apartment || "",
      city: addr.city,
      state: addr.state || "",
      postalCode: addr.postalCode || "",
      country: addr.country || "",
      instructions: addr.instructions || "",
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: AddressFormValues) => {
    try {
      if (editing) {
        await addressService.update(editing.id, values);
        toast.success("Address updated", "Your delivery address changes have been saved.");
      } else {
        await addressService.create(values);
        toast.success("Address saved", "Your new delivery address is ready to use at checkout.");
      }
      setModalOpen(false);
      await loadAddresses();
    } catch (err) {
      toast.error(
        "Couldn't save address",
        getFriendlyErrorMessage(err, "Please check your address fields and try again."),
      );
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await addressService.setDefault(id);
      toast.success("Default address updated", "This address will be selected first at checkout.");
      await loadAddresses();
    } catch (err) {
      toast.error(
        "Couldn't update default address",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await addressService.restore(id);
      toast.success("Address restored", "This address is back in your active addresses.");
      await loadAddresses();
    } catch (err) {
      toast.error(
        "Couldn't restore address",
        getFriendlyErrorMessage(err, "Please try restoring this address again."),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.permanent) {
        await addressService.permanentlyDelete(deleteTarget.id);
        toast.info("Address deleted permanently", "That address has been removed from your account.");
      } else {
        await addressService.softDelete(deleteTarget.id);
        toast.info("Address moved to trash", "You can restore it anytime from Deleted Addresses.");
      }
      setDeleteTarget(null);
      await loadAddresses();
    } catch (err) {
      toast.error(
        "Couldn't remove address",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    }
  };

  if (loading) return <PageLoader message="Loading your addresses..." />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">
            Delivery Addresses
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Save addresses for faster checkout and manage your default location.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {deletedAddresses.length > 0 && (
            <Button
              variant="outline"
              onClick={() => setShowDeleted((s) => !s)}
            >
              {showDeleted
                ? "Hide Deleted"
                : `Deleted (${deletedAddresses.length})`}
            </Button>
          )}
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Address
          </Button>
        </div>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="No saved addresses"
          description="Add a delivery address so you can check out smoothly."
          action={<Button onClick={openCreate}>Add Your First Address</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <Card
              key={addr.id}
              className={addr.isDefault ? "border-red-300 ring-1 ring-red-200" : ""}
            >
              <CardContent className="flex h-full flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-900">
                      {addr.label || "Address"}
                    </span>
                    {addr.isDefault && <Badge variant="brand">Default</Badge>}
                  </div>
                  {addr.recipientName && (
                    <p className="mt-1 text-sm font-medium text-stone-700">
                      {addr.recipientName}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-stone-600">
                    {addr.street}
                    {addr.apartment ? `, ${addr.apartment}` : ""}
                  </p>
                  <p className="text-sm text-stone-600">
                    {[addr.city, addr.state, addr.postalCode]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {addr.phone && (
                    <p className="mt-1 text-xs text-stone-500">
                      Phone: {addr.phone}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
                  {!addr.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetDefault(addr.id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Set Default
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(addr)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-rose-600 hover:bg-rose-50"
                    onClick={() =>
                      setDeleteTarget({ id: addr.id, permanent: false })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showDeleted && deletedAddresses.length > 0 && (
        <div className="space-y-3 pt-4">
          <h2 className="text-lg font-semibold text-stone-800">
            Recently Deleted Addresses
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {deletedAddresses.map((addr) => (
              <Card key={addr.id} className="bg-stone-50">
                <CardContent className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-stone-800">
                      {addr.label || "Address"}
                    </p>
                    <p className="text-xs text-stone-500">
                      {addr.street}, {addr.city}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRestore(addr.id)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() =>
                        setDeleteTarget({ id: addr.id, permanent: true })
                      }
                    >
                      Delete Forever
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Address Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Address" : "Add Delivery Address"}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Label (e.g., Home, Work)"
              placeholder="Home"
              error={errors.label?.message}
              {...register("label")}
            />
            <Input
              label="Recipient name"
              placeholder="Alex Rivera"
              error={errors.recipientName?.message}
              {...register("recipientName")}
            />
          </div>
          <Input
            label="Street address"
            placeholder="123 Margherita Way"
            error={errors.street?.message}
            {...register("street")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Apartment / Suite"
              placeholder="Apt 4B"
              error={errors.apartment?.message}
              {...register("apartment")}
            />
            <Input
              label="Phone number"
              placeholder="+1 555 234 5678"
              error={errors.phone?.message}
              {...register("phone")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="City"
              placeholder="New York"
              error={errors.city?.message}
              {...register("city")}
            />
            <Input
              label="State / Region"
              placeholder="NY"
              error={errors.state?.message}
              {...register("state")}
            />
            <Input
              label="Postal code"
              placeholder="10001"
              error={errors.postalCode?.message}
              {...register("postalCode")}
            />
          </div>
          <Textarea
            label="Delivery instructions (optional)"
            placeholder="Ring bell twice, leave at door..."
            error={errors.instructions?.message}
            {...register("instructions")}
          />
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-stone-300 text-red-600"
              {...register("isDefault")}
            />
            Set as default delivery address
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editing ? "Update Address" : "Save Address"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteTarget?.permanent
            ? "Permanently delete address?"
            : "Remove address?"
        }
        description={
          deleteTarget?.permanent
            ? "This action cannot be undone."
            : "You can restore this address later from Deleted Addresses."
        }
        confirmLabel={deleteTarget?.permanent ? "Delete Forever" : "Remove"}
      />
    </div>
  );
}
