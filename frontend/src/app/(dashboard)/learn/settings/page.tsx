"use client";

import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import BillingModal from "@/components/settings/BillingModal";
import PasswordModal from "@/components/settings/PasswordModal";
import ProfileModal from "@/components/settings/ProfileModal";
import PurchaseHistoryModal from "@/components/settings/PurchaseHistoryModal";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useBilling from "@/hooks/useBilling";

import useOrder from "@/hooks/useOrders";
import useUser from "@/hooks/useUser";
import { CreateBillingDTO } from "@/lib/schemas/order.schema";
import { UpdateProfileDTO } from "@/lib/schemas/user.schema";
import { useAuth } from "@/providers/AuthProvider";

import {
  CreditCard,
  History,
  Lock,
  Mail,
  Phone,
  Trash2,
  User,
} from "lucide-react";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SettingsSkeleton } from "../../studio/settings/page";
import { ModeToggle } from "@/components/ModeToggle";

function SettingsPage() {
  const {
    profile,
    fetchProfile,
    updateProfile,
    changePassword,
    uploadAvatar,
    deleteAccount,
    loading,
  } = useUser();

  const { logout } = useAuth();

  const { orders, getUserOrders } = useOrder();

  const {
    billingAddress,
    getBillingAddress,
    createBillingAddress,
    updateBillingAddress,
  } = useBilling();

  useEffect(() => {
    fetchProfile();
    getUserOrders();
  }, [fetchProfile, getUserOrders]);

  useEffect(() => {
    if (profile?.id) {
      getBillingAddress();
    }
  }, [profile?.id, getBillingAddress]);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleProfileUpdate = async (data: UpdateProfileDTO) => {
    const res = await updateProfile({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone || "",
    });

    if (res) {
      toast.success("Profile updated successfully");
      setProfileModalOpen(false);
    } else {
      toast.error("Failed to update profile");
    }
  };

  const handleCreateBilling = async (data: CreateBillingDTO) => {
    const billingData = {
      ...data,
      email: profile?.email || "",
      phone: profile?.phone || "",
    };

    const res = await createBillingAddress(billingData);

    if (res) {
      toast.success("Billing address created successfully");
      setBillingModalOpen(false);
    } else {
      toast.error("Failed to create billing address");
    }
  };

  const handleEditBilling = async (data: CreateBillingDTO) => {
    if (!billingAddress?.id) return;

    const billingData = {
      ...data,
      email: profile?.email || "",
      phone: profile?.phone || "",
    };

    const res = await updateBillingAddress(billingAddress.id, billingData);

    if (res) {
      toast.success("Billing address updated successfully");
      setBillingModalOpen(false);
    } else {
      toast.error("Failed to update billing address");
    }
  };

  const handlePasswordChange = async () => {
    const res = await changePassword({
      oldPassword,
      newPassword,
    });

    if (res) {
      toast.success("Password changed successfully");
      setOldPassword("");
      setNewPassword("");
      setPasswordModalOpen(false);
    } else {
      toast.error("Password change failed");
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;

    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];

    const formData = new FormData();
    formData.append("avatar", file);

    const avatar = await uploadAvatar(formData);

    if (!avatar) {
      toast.error("Avatar update failed");
      return;
    }

    toast.success("Avatar updated successfully");
    await fetchProfile();
  };

  const handleDeleteAccount = async () => {
    const res = await deleteAccount();

    if (res) {
      toast.success("Account deleted successfully");
      logout();
    } else {
      toast.error("Failed to delete account");
    }

    setDeleteOpen(false);
  };

  const getUserInitials = () => {
    if (!profile?.fullName) return "U";
    return profile.fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading || !profile) {
    return <SettingsSkeleton />;
  }

  return (
    <>
      <div className="min-h-screen p-4 md:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-sm text-muted-foreground">
              Manage your account settings and preferences
            </p>
          </div>

          {/* Profile Summary */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="relative group">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={profile?.avatarUrl} />
                    <AvatarFallback>{getUserInitials()}</AvatarFallback>
                  </Avatar>

                  <label
                    htmlFor="avatar-upload"
                    className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100"
                  >
                    <span className="text-xs text-white">Change</span>
                  </label>

                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                </div>

                <div>
                  <h2 className="text-xl font-semibold">{profile?.fullName}</h2>

                  <p className="text-sm text-muted-foreground">
                    {profile?.email}
                  </p>

                  <Badge variant="secondary" className="mt-2">
                    Member since{" "}
                    {profile?.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString()
                      : "-"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Settings Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Profile */}
            <Card>
              <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <User size={18} />
                  Profile Information
                </CardTitle>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setProfileModalOpen(true)}
                >
                  Edit
                </Button>
              </CardHeader>

              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <User size={14} />
                  {profile?.fullName || "Not set"}
                </div>

                <div className="flex items-center gap-2">
                  <Mail size={14} />
                  {profile?.email}
                </div>

                <div className="flex items-center gap-2">
                  <Phone size={14} />
                  {profile?.phone || "Not set"}
                </div>
              </CardContent>
            </Card>
            {/* Security */}
            <Card>
              <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Lock size={18} />
                  Security
                </CardTitle>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setPasswordModalOpen(true)}
                >
                  Change
                </Button>
              </CardHeader>

              <CardContent className="text-sm text-muted-foreground">
                Update your password regularly to keep your account secure.
              </CardContent>
            </Card>

            {/* Billing */}
            <Card>
              <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <CreditCard size={18} />
                  Billing Details
                </CardTitle>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setBillingModalOpen(true)}
                >
                  {billingAddress ? "Edit" : "Add"}
                </Button>
              </CardHeader>

              {billingAddress ? (
                <CardContent className="text-sm space-y-2">
                  <p className="font-semibold">
                    {billingAddress.name || "Billing Name Not Set"}
                  </p>

                  {billingAddress.address && (
                    <p className="text-muted-foreground">
                      {billingAddress.address}
                    </p>
                  )}

                  {(billingAddress.city || billingAddress.state) && (
                    <p className="text-muted-foreground">
                      {[billingAddress.city, billingAddress.state]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}

                  {(billingAddress.country || billingAddress.zip) && (
                    <p className="text-muted-foreground">
                      {[billingAddress.country, billingAddress.zip]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  )}
                </CardContent>
              ) : (
                <CardContent className="text-sm text-muted-foreground">
                  Add your billing address
                </CardContent>
              )}
            </Card>

            {/* Orders */}
            <Card>
              <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <History size={18} />
                  Purchase History
                </CardTitle>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setHistoryModalOpen(true)}
                >
                  View All
                </Button>
              </CardHeader>

              <CardContent>
                {orders?.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No purchases yet
                  </p>
                ) : (
                  orders?.slice(0, 2).map((order) => (
                    <div
                      key={order.id}
                      className="flex justify-between text-sm"
                    >
                      <span>{order?.course?.title}</span>
                      <Badge variant="secondary">₹{order.price}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Theme */}
          <Card className="mt-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Appearance</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Customize how the interface looks on your device
                </p>
              </div>

              <ModeToggle />
            </CardHeader>

            <CardContent className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Toggle between light and dark mode
              </span>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="mt-6 border-red-200">
            <CardHeader>
              <CardTitle className="text-red-600 flex gap-2 items-center">
                <Trash2 size={18} />
                Danger Zone
              </CardTitle>
            </CardHeader>

            <CardContent className="flex justify-between items-center">
              <div>
                <p className="font-medium">Delete Account</p>

                <p className="text-sm text-muted-foreground">
                  Permanently delete your account
                </p>
              </div>

              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                Delete Account
              </Button>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Legal</CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-2 text-sm">
              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                Refund Policy
              </a>

              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                Terms & Conditions
              </a>

              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                Privacy Policy
              </a>

              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                Shipping & Delivery
              </a>

              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                Contact Us
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Modals */}
      <ProfileModal
        open={profileModalOpen}
        mode="edit"
        profile={profile ? profile : null}
        onSubmit={handleProfileUpdate}
        onOpenChange={setProfileModalOpen}
        loading={loading}
      />
      <PasswordModal
        open={passwordModalOpen}
        onOpenChange={setPasswordModalOpen}
        oldPassword={oldPassword}
        newPassword={newPassword}
        setOldPassword={setOldPassword}
        setNewPassword={setNewPassword}
        onChange={handlePasswordChange}
        loading={loading}
      />
      <BillingModal
        open={billingModalOpen}
        mode={billingAddress ? "edit" : "create"}
        profile={profile}
        billingAddress={billingAddress}
        onSubmit={billingAddress ? handleEditBilling : handleCreateBilling}
        onOpenChange={setBillingModalOpen}
        loading={loading}
      />
      <PurchaseHistoryModal
        open={historyModalOpen}
        onOpenChange={setHistoryModalOpen}
        orders={orders}
      />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        description="This action is permanent. Your account and all associated data will be removed."
      />
    </>
  );
}

export default SettingsPage;
