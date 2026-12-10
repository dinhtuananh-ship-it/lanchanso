"use client";
import { signOut } from "next-auth/react";
export function SignOutButton(){return <button className="btn btn-outline" onClick={()=>signOut({callbackUrl:"/admin/login"})}>Đăng xuất</button>}
