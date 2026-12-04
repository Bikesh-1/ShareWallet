"use client"
import { LogOut } from 'lucide-react';
import { useUserDetails } from "@/hooks/useUserDetails";

export default function Sidebarmsg() {
     const {
        data: userdetails,
        isPending,
        isError,
        error
    } = useUserDetails();

    if (isPending) {
        return <p>Loading...</p>
    }

    if (isError) {
        return <p>{error.message}</p>
    }

    return (
        <div>
            {userdetails ? (
                <div className="border-t border-[#E5E7EB] bg-[#FFFFFF] p-4 flex items-center justify-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-[#DCFCE7] border border-[#15803D]/30 flex items-center justify-center text-[#dadada] font-bold">
                        {userdetails.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-[#171717]">
                            <span>{userdetails.name}</span>
                        </h2>

                        <p className="text-sm text-gray-400">
                            <span className="font-mono text-[#171717]">
                                {userdetails.user.coustumerId}
                            </span>
                        </p>
                    </div>
                    <button className="text-[#171717] cursor-pointer">
                        <LogOut />
                    </button>
                    
                </div>
            ) : (
                <p className="text-gray-400">Loading...</p>
            )}
        </div>
    )
}