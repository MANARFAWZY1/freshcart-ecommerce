"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthGate from "@/components/layout/AuthGate";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { addAddress, getAddresses, getErrorMessage, removeAddress } from "@/services/api";
import type { Address } from "@/types";

function ProfileContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState({ name: "", details: "", phone: "", city: "", postalCode: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAddresses().then(setAddresses).catch(() => setAddresses([]));
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name || !form.details || !form.city || !form.phone) {
      toast("Fill in the address name, details, city and phone.", "error");
      return;
    }
    setSaving(true);
    try {
      const updated = await addAddress(form);
      setAddresses(updated);
      setForm({ name: "", details: "", phone: "", city: "", postalCode: "" });
      toast("Address saved.");
    } catch (error) {
      toast(getErrorMessage(error, "Could not save the address."), "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      setAddresses(await removeAddress(id));
      toast("Address removed.", "info");
    } catch (error) {
      toast(getErrorMessage(error, "Could not remove the address."), "error");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Account details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Name</dt>
              <dd className="font-medium text-ink">{user?.name}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Email</dt>
              <dd className="font-medium text-ink">{user?.email}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Phone</dt>
              <dd className="font-medium text-ink">{user?.phone ?? "-"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">Role</dt>
              <dd className="font-medium capitalize text-ink">{user?.role ?? "user"}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/orders" className="btn-outline">My orders</Link>
            <Link href="/change-password" className="btn-outline">Change password</Link>
            <Link href="/wishlist" className="btn-outline">My wishlist</Link>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Saved addresses</h2>
          {addresses.length === 0 ? (
            <p className="mt-2 text-sm text-gray-500">No saved addresses yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {addresses.map((address) => (
                <li key={address._id} className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">{address.name}</p>
                    <p className="text-xs text-gray-500">
                      {address.details}, {address.city} · {address.phone}
                    </p>
                  </div>
                  <button type="button" onClick={() => remove(address._id)} className="text-xs font-medium text-red-600 hover:underline">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="h-fit rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-ink">Add an address</h2>
        <form onSubmit={save} className="mt-4 space-y-3">
          <div>
            <label htmlFor="address-name" className="field-label">Label</label>
            <input id="address-name" className="field-input" placeholder="Home" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </div>
          <div>
            <label htmlFor="address-details" className="field-label">Details</label>
            <input id="address-details" className="field-input" placeholder="Street, building, floor" value={form.details} onChange={(event) => setForm({ ...form, details: event.target.value })} />
          </div>
          <div>
            <label htmlFor="address-city" className="field-label">City</label>
            <input id="address-city" className="field-input" placeholder="Cairo" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
          </div>
          <div>
            <label htmlFor="address-phone" className="field-label">Phone</label>
            <input id="address-phone" className="field-input" placeholder="01012345678" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </div>
          <div>
            <label htmlFor="address-postal" className="field-label">Postal code</label>
            <input id="address-postal" className="field-input" placeholder="11511" value={form.postalCode} onChange={(event) => setForm({ ...form, postalCode: event.target.value })} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            Save address
          </button>
        </form>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink sm:text-3xl">My profile</h1>
      <AuthGate title="Sign in to see your profile" message="Your profile and addresses are stored in your account.">
        <ProfileContent />
      </AuthGate>
    </div>
  );
}
