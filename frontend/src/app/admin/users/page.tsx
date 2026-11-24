"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Loader2,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import useAdmin from "@/hooks/useAdmin";
import { Role } from "@/lib/types/user.types";

const roleValues = [Role.ADMIN, Role.INSTRUCTOR, Role.STUDENT] as const;

function isRole(value: string): value is Role {
  return roleValues.some((role) => role === value);
}

export default function AdminUsersPage() {
  const {
    users,
    loading,
    error,
    fetchUsers,
    updateUserStatus,
    updateUserRole,
  } = useAdmin();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>(Role.INSTRUCTOR);
  const [workingId, setWorkingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchUsers({
        search: search.trim() || undefined,
        role: roleFilter === "all" ? undefined : roleFilter,
      });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search, roleFilter, fetchUsers]);

  const handleStatus = async (userId: string, isActive: boolean) => {
    setWorkingId(userId);
    const result = await updateUserStatus(userId, isActive);
    setWorkingId(null);

    if (result) {
      toast.success(isActive ? "Account activated" : "Account paused");
    } else {
      toast.error("Account status could not be updated");
    }
  };

  const handleRole = async (userId: string, value: string) => {
    if (!isRole(value)) return;

    setWorkingId(userId);
    const result = await updateUserRole(userId, value);
    setWorkingId(null);

    if (result) {
      toast.success("Access level updated");
    } else {
      toast.error("Access level could not be updated");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Platform admin</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Instructor accounts
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Approve, pause, and support the people who teach on Cohort. Course
            and student operations stay in each instructor&apos;s Studio.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/billing">
            <CreditCard className="mr-2 size-4" />
            Billing &amp; plans
          </Link>
        </Button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            className="pl-9"
          />
        </div>

        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All accounts</SelectItem>
            <SelectItem value={Role.INSTRUCTOR}>Instructors</SelectItem>
            <SelectItem value={Role.STUDENT}>Students</SelectItem>
            <SelectItem value={Role.ADMIN}>Admins</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <Card>
          <CardContent className="p-4 text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Access</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Courses</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center">
                    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      Loading accounts...
                    </span>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-10 text-center text-sm text-muted-foreground"
                  >
                    No accounts match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <p className="font-medium">{user.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={user.role}
                        onValueChange={(value) =>
                          void handleRole(user.id, value)
                        }
                        disabled={workingId === user.id}
                      >
                        <SelectTrigger size="sm" className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={Role.STUDENT}>Student</SelectItem>
                          <SelectItem value={Role.INSTRUCTOR}>
                            Instructor
                          </SelectItem>
                          <SelectItem value={Role.ADMIN}>Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? "default" : "secondary"}>
                        {user.isActive ? "Active" : "Paused"}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {user._count?.createdCourses ?? 0}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={workingId === user.id}
                        onClick={() =>
                          void handleStatus(user.id, !user.isActive)
                        }
                      >
                        {workingId === user.id ? (
                          <Loader2 className="mr-2 size-4 animate-spin" />
                        ) : user.isActive ? (
                          <UserX className="mr-2 size-4" />
                        ) : (
                          <UserCheck className="mr-2 size-4" />
                        )}
                        {user.isActive ? "Pause" : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" />
        Admins manage accounts, plans, and billing. Course content, cohorts, and
        student records belong to each instructor.
      </p>
    </div>
  );
}
