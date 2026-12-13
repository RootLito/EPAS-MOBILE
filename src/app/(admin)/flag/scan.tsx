import { FlagAttendance } from "@/components/FlagAttendance";
import { LiveClock } from "@/components/LiveClock";
import { ScanResult, ScanResultModal } from "@/components/ScanResultModal";
import { authService } from "@/services/authService";
import { flagAttendanceService } from "@/services/flagAttendanceService";
import { FlagAttendance as FlagAttendanceType } from "@/types/flagAttendance";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Calendar, Info, ListOrdered } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function FlagScanScreen() {
  const router = useRouter();

  // 1. Receive the selected ceremony & date from index.tsx
  const params = useLocalSearchParams<{
    ceremonyType?: string;
    targetDate?: string;
  }>();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);

  // 2. Prioritize what was selected in index.tsx
  const today = new Date();
  const fallbackDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const fallbackCeremony =
    today.getDay() === 5 ? "Flag Lowering" : "Flag Raising";

  const ceremonyType =
    (params.ceremonyType as "Flag Raising" | "Flag Lowering") ||
    fallbackCeremony;
  const scanDateStr = params.targetDate || fallbackDate;

  // Data & Scans State
  const [todayScans, setTodayScans] = useState<FlagAttendanceType[]>([]);
  const [loadingScans, setLoadingScans] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal State
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const fetchScans = useCallback(async () => {
    try {
      setLoadingScans(true);
      const data = await flagAttendanceService.getUsersWithAttendance(
        ceremonyType,
        scanDateStr,
      );
      // Filter to show only records that actually scanned (Present or Late)
      const scannedOnly = data.filter(
        (item) => item.status !== "Did Not Attend" && item.status !== "Absent",
      );
      setTodayScans(scannedOnly);
    } catch (error) {
      console.error("Failed to fetch scans:", error);
    } finally {
      setLoadingScans(false);
      setRefreshing(false);
    }
  }, [ceremonyType, scanDateStr]);

  useEffect(() => {
    fetchScans();
  }, [fetchScans]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchScans();
  };

  if (!permission) {
    return (
      <View className="flex-1 bg-gray-100 justify-center items-center">
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-white justify-center items-center p-6">
        <Text className="text-center text-gray-700 mb-4 text-base">
          Camera permission is required to scan employee ID barcodes.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-brand-500 px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (scanning || scanResult) return;
    setScanning(true);

    try {
      // 1. Check if user exists
      const user = await authService.getUserByCode(data);

      if (!user) {
        setScanResult({
          type: "error",
          title: "User Not Found",
          message: `No registered employee found with ID Code: ${data}`,
        });
        return;
      }

      // 2. Check for existing scan for this specific ceremony and date
      const existingRecord =
        await flagAttendanceService.checkExistingAttendance(
          user.id,
          ceremonyType,
          scanDateStr,
        );

      if (existingRecord) {
        setScanResult({
          type: "error",
          title: "Already Scanned",
          message: `${user.fullname} has already scanned for ${ceremonyType} on ${scanDateStr}!`,
          userCode: user.code,
          userName: user.fullname,
        });
        return;
      }

      // 3. Status is always Present
      const currentTime = new Date();
      const nowStr = currentTime.toTimeString().split(" ")[0];

      // 4. Record attendance using selected ceremony and date
      await flagAttendanceService.recordAttendance({
        client_id: user.id,
        code: user.code,
        ceremony_type: ceremonyType,
        status: "Present",
        scan_date: scanDateStr,
        scan_time: nowStr,
      });

      // Refresh live scanned list
      await fetchScans();

      // 5. Show Success Result
      setScanResult({
        type: "success",
        title: "Attendance Recorded!",
        userCode: user.code,
        userName: user.fullname,
        timeScanned: nowStr,
      });
    } catch (err: any) {
      setScanResult({
        type: "error",
        title: "Scanning Error",
        message:
          err.message || "Something went wrong while recording attendance.",
      });
    }
  };

  const handleCloseModal = () => {
    setScanResult(null);
    setScanning(false);
  };

  return (
    <View className="flex-1 bg-white relative">
      {/* Header Section */}
      <View className="px-6 pt-3 mb-2">
        <Text className="text-3xl font-extrabold text-brand-500 tracking-tight">
          Attendance Scan
        </Text>
        <View className="flex-row items-center gap-2 mt-2">
          {/* Active Ceremony Badge */}
          <View className="flex-row items-center bg-slate-100 px-3 py-1 rounded-full">
            <View className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
            <Text className="text-xs font-semibold text-brand-500 uppercase tracking-wider">
              {ceremonyType}
            </Text>
          </View>
          {/* Active Date Badge */}
          <View className="flex-row items-center bg-slate-100 px-3 py-1 rounded-full">
            <Calendar size={12} color="#395886" className="mr-1" />
            <Text className="text-xs font-semibold text-brand-500 tracking-wider">
              {scanDateStr}
            </Text>
          </View>
        </View>
      </View>

      {/* Info Banner */}
      <View className="px-6 my-4">
        <View className="w-full bg-brand-50 border border-brand-200 rounded-xl p-3 flex-row items-center gap-2.5">
          <Info size={20} color="#395886" className="shrink-0" />
          <Text className="text-brand-500 text-xs leading-4 flex-1">
            Logging for <Text className="font-bold">{ceremonyType}</Text> on{" "}
            <Text className="font-bold">{scanDateStr}</Text>. Align barcode
            inside the camera box.
          </Text>
        </View>
      </View>

      {/* Camera Box */}
      <View className="px-6 mb-4">
        <View className="w-full h-56 rounded-2xl overflow-hidden border border-brand-200 bg-black relative shadow-md">
          <CameraView
            facing="back"
            style={StyleSheet.absoluteFill}
            onBarcodeScanned={scanning ? undefined : handleBarcodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["qr", "code128", "code39", "ean13"],
            }}
          />

          {scanning && !scanResult && (
            <View className="absolute inset-0 bg-black/60 justify-center items-center">
              <ActivityIndicator size="large" color="#ffffff" />
              <Text className="text-white text-xs font-medium mt-2">
                Processing Attendance...
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Live Ticking Clock */}
      <LiveClock />

      {/* Scanned List Header */}
      <View className="px-6 mb-2 flex-row items-center justify-between">
        <Text className="text-base font-bold text-slate-800">
          Scanned ({todayScans.length})
        </Text>
      </View>

      {/* Scanned List */}
      <ScrollView
        className="flex-1 px-6"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loadingScans ? (
          <View className="py-6 items-center justify-center">
            <ActivityIndicator size="small" color="#0F172A" />
          </View>
        ) : todayScans.length > 0 ? (
          todayScans
            .slice()
            .reverse()
            .map((item) => <FlagAttendance key={item.id} item={item} />)
        ) : (
          <View className="py-8 mx-2 items-center justify-center bg-slate-50 rounded-2xl border border-slate-100">
            <Text className="text-sm font-semibold text-slate-400">
              No scans recorded for {ceremonyType} on {scanDateStr}.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Back Button */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.back()}
        className="absolute bottom-8 right-6 w-20 h-20 rounded-full bg-brand-500 justify-center items-center shadow-lg border border-white/20 z-50"
        style={{
          elevation: 6,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 5,
        }}
      >
        <ListOrdered size={28} color="#ffffff" />
      </TouchableOpacity>

      {/* Reusable Result Modal */}
      <ScanResultModal
        visible={!!scanResult}
        result={scanResult}
        onClose={handleCloseModal}
      />
    </View>
  );
}
