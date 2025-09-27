'use client';
import React from "react";
import toast from "react-hot-toast";
import UserInfo from "@/components/ui/functional/user-info";
import { getLoggedInUser } from "@/actions/users"
import { IUserStore, useUserStore } from "@/app/store/user-store";
function AdminDashboardPage() {
  const {user} = useUserStore() as IUserStore;

  

  return <div><h1>Admin Dashboard Page</h1>
  {user && < UserInfo user = {user!}/>}
  </div>;
}

export default AdminDashboardPage;
