"use client";

import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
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
  VerifiedIcon,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SettingsSkeleton } from "../../studio/settings/page";
import { ModeToggle } from "@/components/settings/ModeToggle";
import EmailVerifyModal from "@/components/settings/EmailVerifyModal";

function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();

  const {
    profile,
    fetchProfile,
    updateProfile,
    changePassword,
    uploadAvatar,
    deleteAccount,
    loading,
  } = useUser();

  const { orders, getUserOrders } = useOrder();

  const {
    billingAddress,
    getBillingAddress,
    createBillingAddress,
    updateBillingAddress,
    deleteBillingAddress,
  } = useBilling();

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login?next=%2Flearn%2Fsettings");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user) return;

    void fetchProfile();
    void getUserOrders();
  }, [authLoading, user, fetchProfile, getUserOrders]);

  useEffect(() => {
    if (authLoading || !user) return;
    if (profile?.id) {
      void getBillingAddress();
    }
  }, [authLoading, user, profile?.id, getBillingAddress]);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [billingDeleteOpen, setBillingDeleteOpen] = useState(false);

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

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

  const handleVerifyEmail = async (email: string) => {
    try {
      toast.success("Verification email sent");
      return true;
    } catch {
      toast.error("Failed to send verification email");
      return false;
    }
  };

  const handleCreateBilling = async (data: CreateBillingDTO) => {
    const billingData = {
      ...data,
      email: profile?.email || data.email,
      phone: profile?.phone || data.phone,
    };

    const res = await createBillingAddress(billingData);

    if (res) {
      toast.success("College address created successfully");
      setBillingModalOpen(false);
    } else {
      toast.error("Failed to create College address");
    }
  };

  const handleEditBilling = async (data: CreateBillingDTO) => {
    if (!billingAddress?.id) return;

    const billingData = {
      ...data,
      email: profile?.email || data.email,
      phone: profile?.phone || data.phone,
    };

    const res = await updateBillingAddress(billingAddress.id, billingData);

    if (res) {
      toast.success("College address updated successfully");
      setBillingModalOpen(false);
    } else {
      toast.error("Failed to update College address");
    }
  };

  const handleDeleteBilling = async () => {
    if (!billingAddress?.id) return;

    const res = await deleteBillingAddress(billingAddress.id);

    if (res) {
      toast.success("College address deleted successfully");
    } else {
      toast.error("Failed to delete College address");
    }

    setBillingDeleteOpen(false);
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

  if (authLoading || !user || loading || !profile) {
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

          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                {/* Avatar */}
                <div className="relative group">
                  <Avatar className="h-24 w-24 ring-2 ring-border">
                    <AvatarImage src={profile?.avatarUrl} />
                    <AvatarFallback>{getUserInitials()}</AvatarFallback>
                  </Avatar>

                  <label
                    htmlFor="avatar-upload"
                    className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/50 opacity-0 transition group-hover:opacity-100"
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

                {/* Info */}
                <div className="flex-1 space-y-2">
                  <h2 className="text-xl font-semibold leading-none">
                    {profile?.fullName}
                  </h2>

                  {/* Email + Verification */}
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">
                      {profile?.email}
                    </span>
                  </div>

                  {/* Meta */}
                  <div className="pt-1">
                    <Badge variant="secondary">
                      Member since{" "}
                      {profile?.createdAt
                        ? new Date(profile.createdAt).toLocaleDateString()
                        : "-"}
                    </Badge>
                  </div>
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

                <div className="flex justify-between">
                  <div className="flex items-center gap-2">
                    <Mail size={14} />
                    {profile?.email}
                  </div>
                  <div className="flex gap-3">
                    {profile.emailVerified ? (
                      <Badge className="flex items-center gap-1 bg-green-50 text-green-700 border border-green-200">
                        <VerifiedIcon size={14} />
                        Verified
                      </Badge>
                    ) : (
                      <>
                        <Badge className="bg-amber-50 text-red-700 border ">
                          Not verified
                        </Badge>
                      </>
                    )}
                    {!profile.emailVerified && (
                      <Button
                        onClick={() => setVerifyModalOpen(true)}
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs border-amber-300 hover:bg-amber-50"
                      >
                        Verify Email
                      </Button>
                    )}
                  </div>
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
              <CardHeader className="flex flex-row justify-between items-start">
                <CardTitle className="flex items-center gap-2">
                  <CreditCard size={18} />
                  College Details
                </CardTitle>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setBillingModalOpen(true)}
                  >
                    {billingAddress ? "Edit" : "Add"}
                  </Button>

                  {billingAddress && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => setBillingDeleteOpen(true)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </CardHeader>

              {billingAddress ? (
                <CardContent className="text-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {billingAddress.name || "Student Name Not Set"}
                    </p>
                  </div>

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
                <CardContent className="flex flex-col items-center justify-center text-center text-sm text-muted-foreground py-8">
                  <CreditCard className="mb-2 opacity-50" />
                  <p>No college address added</p>
                  <p className="text-xs">
                    Add details for certificates and billing
                  </p>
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
                <CardTitle className="text-base mb-3">Appearance</CardTitle>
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

      <EmailVerifyModal
        open={verifyModalOpen}
        email={profile?.email}
        onVerify={handleVerifyEmail}
        onOpenChange={setVerifyModalOpen}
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
        open={billingDeleteOpen}
        onOpenChange={setBillingDeleteOpen}
        onConfirm={handleDeleteBilling}
        title="Delete College Address"
        description="This will permanently remove your saved college details."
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
