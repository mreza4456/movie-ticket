"use client";

import React, { useEffect, useState } from "react";
import PageTittle from "@/components/ui/page-tittle";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { IBooking, IUser } from "@/interface";
import { getAllUsers, updateUserRole } from "@/actions/users";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function AdminUsersPage() {
    const [users, setUsers] = useState<IUser[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [openRoleModal, setOpenRoleModal] = useState<boolean>(false);
    const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
    const [newRole, setNewRole] = useState<string>("user");
    const [updating, setUpdating] = useState<boolean>(false);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response: any = await getAllUsers();
            if (!response.success) throw new Error(response.message);
            setUsers(response.data || []);
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const columns = ["Username", "Email", "Created At", "Role", "Actions"];

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("id-ID", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const handleUpdateRole = async () => {
        if (!selectedUser) return;
        try {
            setUpdating(true);
            const res = await updateUserRole(selectedUser.id, newRole);
            if (!res.success) throw new Error(res.message);
            toast.success("Role updated successfully");
            setOpenRoleModal(false);
            fetchUsers(); // refresh data
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div>
            <PageTittle tittle="All Users" />

            <Table>
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => (
                            <TableHead key={column} className="text-left">
                                {column}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={columns?.length ?? 4}>
                                Loading...
                            </TableCell>
                        </TableRow>
                    ) : users.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns?.length ?? 4}>
                                No users found
                            </TableCell>
                        </TableRow>
                    ) : (
                        users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>{user.username ?? "-"}</TableCell>
                                <TableCell>{user.email ?? "-"}</TableCell>
                                <TableCell>
                                    {user.created_at
                                        ? formatDate(user.created_at)
                                        : "-"}
                                </TableCell>
                                <TableCell>{user.role ?? "-"}</TableCell>
                                <TableCell>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setNewRole(user.role ?? "user");
                                            setOpenRoleModal(true);
                                        }}
                                    >
                                        Edit Role
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {/* Edit Role Modal */}
            <Dialog open={openRoleModal} onOpenChange={setOpenRoleModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Role</DialogTitle>
                        <DialogDescription>
                            Change role for{" "}
                            <span className="font-semibold">
                                {selectedUser?.username}
                            </span>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mt-4">
                        <Select
                            value={newRole}
                            onValueChange={(val) => setNewRole(val)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="teacher">Teacher</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex justify-end gap-2 mt-6">
                        <Button
                            variant="outline"
                            onClick={() => setOpenRoleModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateRole}
                            disabled={updating}
                        >
                            {updating ? "Saving..." : "Save"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default AdminUsersPage;
