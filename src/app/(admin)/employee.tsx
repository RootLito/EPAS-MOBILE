import { EmployeeCard } from "@/components/EmployeeCard";
import { fetchClients } from "@/services/userService";
import { UserProfile } from "@/types/user";
import { Search, Users } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Text,
    TextInput,
    View,
} from "react-native";

const EmployeeScreen = () => {
  const [employees, setEmployees] = useState<UserProfile[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadEmployees = async () => {
    try {
      const data = await fetchClients();
      setEmployees(data);
      setFilteredEmployees(data);
    } catch (error) {
      console.error("Failed to load employees:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  // Filter clients based on search input
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredEmployees(employees);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = employees.filter(
        (emp) =>
          emp.fullname?.toLowerCase().includes(query) ||
          emp.position?.toLowerCase().includes(query) ||
          emp.office?.toLowerCase().includes(query) ||
          emp.code?.toLowerCase().includes(query),
      );
      setFilteredEmployees(filtered);
    }
  }, [searchQuery, employees]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadEmployees();
  };

  return (
    <View className="flex-1">
      <FlatList
        data={filteredEmployees}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <EmployeeCard item={item} />}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        contentContainerClassName="px-6 pb-6"
        contentContainerStyle={
          filteredEmployees.length === 0 ? { flexGrow: 1 } : undefined
        }
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListHeaderComponent={
          <>
            {/* Title */}
            <Text className="text-3xl font-extrabold text-brand-500 mb-4 tracking-tight">
              Employees
            </Text>

            {/* Search Bar */}
            <View className="flex-row items-center bg-slate-100 px-4 py-3 rounded-2xl mb-4 border border-slate-200/50">
              <Search size={20} color="#94A3B8" />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search Employee..."
                placeholderTextColor="#94A3B8"
                className="flex-1 ml-3 text-base text-slate-800 font-medium p-0"
              />
            </View>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View className="flex-1 justify-center items-center py-10">
              <ActivityIndicator size="large" color="#0F172A" />
            </View>
          ) : (
            <View className="bg-slate-50 border border-slate-200/80 rounded-3xl p-8 items-center justify-center my-2">
              {/* Badge Icon */}
              <View className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 items-center justify-center mb-3.5 shadow-2xs">
                <Users size={28} color="#395886" />
              </View>
              <Text className="text-base font-bold text-brand-500 tracking-tight">
                No Employees Found
              </Text>

              <Text className="text-xs text-slate-400 text-center mt-1.5 max-w-[240px] leading-relaxed font-medium">
                There are currently no employees or profiles available to
                display.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
};

export default EmployeeScreen;
