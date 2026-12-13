import { UserProfile } from "@/types/user";
import { Briefcase, Building2, ScanBarcode, User } from "lucide-react-native";
import React from "react";
import { Image, Text, View } from "react-native";

interface EmployeeCardProps {
  item: UserProfile;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ item }) => {
  const firstName = item?.fullname?.split(" ")[0] || "User";
  const lastName = item?.fullname?.split(" ").slice(1).join(" ") || "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ");

  return (
    <View className="w-[48%] mb-3 bg-white rounded-2xl border border-slate-200/80 overflow-hidden justify-between shadow-2xs">
      {/* 1. Top Section: Bluish Avatar, Dark Blue Name, and Blue Badge */}
      <View className="pt-5 pb-3.5 px-3 items-center text-center w-full">
        {/* Bluish Avatar Holder */}
        <View className="w-24 h-24 rounded-full bg-brand-50 border-2 border-brand-100 items-center justify-center mb-3 overflow-hidden">
          {item.avatar_url ? (
            <Image
              source={{ uri: item.avatar_url }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <User size={38} color="#395886" />
          )}
        </View>

        {/* Dark Blue Full Name (Uppercase) */}
        <View className="items-center w-full mb-2">
          <Text
            className="text-sm font-extrabold text-brand-500 tracking-tight leading-tight text-center uppercase"
            numberOfLines={2}
          >
            {fullName}
          </Text>
        </View>

        {/* Blue Employee Code Badge */}
        {item.code ? (
          <View className="flex-row items-center gap-1.5 px-2.5 py-1 bg-brand-50 border border-brand-100 rounded-full">
            <ScanBarcode size={11} color="#395886" />
            <Text
              className="text-[10px] font-mono font-bold text-brand-500 tracking-wider"
              numberOfLines={1}
            >
              {item.code}
            </Text>
          </View>
        ) : (
          <View className="h-6" />
        )}
      </View>

      {/* 2. Full-Width Divider Line & Metadata Section */}
      <View className="w-full border-t border-slate-100 px-3 py-3 gap-1.5 bg-slate-50/50">
        {/* Position */}
        <View className="flex-row items-center gap-1.5 w-full">
          <Briefcase size={12} color="#94A3B8" />
          <Text
            className="text-[10px] font-semibold uppercase text-slate-400 flex-1 tracking-tight"
            numberOfLines={1}
          >
            {item.position || "NO POSITION"}
          </Text>
        </View>

        {/* Office */}
        <View className="flex-row items-center gap-1.5 w-full">
          <Building2 size={12} color="#94A3B8" />
          <Text
            className="text-[10px] font-semibold uppercase text-slate-400 flex-1 tracking-tight"
            numberOfLines={1}
          >
            {item.office || "NO OFFICE ASSIGNED"}
          </Text>
        </View>
      </View>
    </View>
  );
};
