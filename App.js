import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Image,
  SafeAreaView,
  StatusBar,
  Platform,
  Modal,
  ScrollView,
} from "react-native";

// Endpoint API Publik (Standar Industri & Mendukung FlatList Array)
const API_URL = "https://jsonplaceholder.typicode.com/users";

// =====================================================================
// 💡 PENGATURAN SCREENSHOT TUGAS (TRIK MEMUNCULKAN LOADING)
// Ubah nilai di bawah menjadi 'false' jika Anda sudah selesai memotret layar loading!
const TAHAN_LOADING_5_DETIK = false;
// =====================================================================

export default function App() {
  // --- 1. STATE MANAGEMENT (LEVEL 1) ---
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- 2. STATE FITUR LEVEL 2 & 3 ---
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(true);

  // --- 3. STATE FITUR UNGGULAN (MODAL DETAIL PERUSAHAAN) ---
  const [selectedUser, setSelectedUser] = useState(null);

  // --- CORE FUNGSI: ASYNCHRONOUS NATIVE FETCH ---
  const fetchUsersData = async (isPTR = false) => {
    if (!isPTR) setLoading(true);
    setError(null);

    try {
      // Trik Jeda Waktu Buatan agar indikator loading sempat di-screenshot
      if (TAHAN_LOADING_5_DETIK && !isPTR) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }

      const response = await fetch(API_URL);

      // Wajib cek response.ok sesuai kaidah Rubrik Penilaian OBE
      if (!response.ok) {
        throw new Error(
          `Gagal terhubung ke server (HTTP Status: ${response.status})`,
        );
      }

      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError(
        err.message ||
          "Terjadi kesalahan jaringan. Periksa koneksi internet Anda.",
      );
      console.log("Fetch Error:", err);
    } finally {
      // Poin Rubrik: State loading WAJIB dimatikan di dalam blok finally
      if (!isPTR) setLoading(false);
      if (isPTR) setRefreshing(false);
    }
  };

  // Lifecycle Mount Pertama Kali (Dependency Array Kosong [])
  useEffect(() => {
    fetchUsersData();
  }, []);

  // Handler Pull-to-Refresh (Level 2)
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUsersData(true);
  }, []);

  // Proses Filter Pencarian & Sorting A-Z (Level 2 & 3)
  const processedUsers = useMemo(() => {
    let result = users.filter(
      (u) =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.company.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    result.sort((a, b) => {
      return sortAsc
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    });

    return result;
  }, [users, searchQuery, sortAsc]);

  // Generator URL Gambar (Menggunakan Picsum agar 100% lolos mesin render Android Fresco)
  const getBuildingImage = (id) =>
    `https://picsum.photos/seed/officebuilding${id}/200/200`;

  // --- RENDER KOMPONEN KARTU ---
  const renderUserCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => setSelectedUser(item)} // Membuka Modal Detail
        activeOpacity={0.7}
      >
        {/* Gambar Gedung dengan placeholder backgroundColor agar tidak gaib di Android */}
        <Image
          source={{ uri: getBuildingImage(item.id) }}
          style={styles.buildingImage}
          resizeMode="cover"
        />

        <View style={styles.cardInfo}>
          <Text style={styles.companyTitle}>🏢 {item.company.name}</Text>
          <Text style={styles.nameText}>👤 PIC: {item.name}</Text>
          <Text style={styles.emailText}>📧 {item.email}</Text>

          <View style={styles.badgeContainer}>
            <View style={styles.cityBadge}>
              <Text style={styles.badgeText}>📍 {item.address.city}</Text>
            </View>
            <View style={styles.actionBadge}>
              <Text style={styles.actionBadgeText}>Klik Lihat Detail →</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ===================================================================
  // KONDISI UI 1: LOADING STATE
  // ===================================================================
  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color="#0D8ABC" />
        <Text style={styles.stateTitle}>Menghubungi Server...</Text>
        <Text style={styles.stateSub}>
          Sedang memuat direktori perusahaan (Jeda tes 5 detik)
        </Text>
      </View>
    );
  }

  // ===================================================================
  // KONDISI UI 2: ERROR STATE (+ TOMBOL RETRY / COBA LAGI)
  // ===================================================================
  if (error) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Koneksi Terputus</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={() => fetchUsersData()}
        >
          <Text style={styles.retryBtnText}>Coba Lagi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ===================================================================
  // KONDISI UI 3: SUCCESS STATE (DAFTAR UTAMA)
  // ===================================================================
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F6F8" />

      {/* Bagian Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CorpDirectory</Text>
        <Text style={styles.headerSub}>
          REST API Consumer • Misi Praktek 11
        </Text>
      </View>

      {/* Toolbar: Input Pencarian (Lvl 2) & Tombol Urutan (Lvl 3) */}
      <View style={styles.toolbar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama perusahaan atau PIC..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity
          style={styles.sortBtn}
          onPress={() => setSortAsc(!sortAsc)}
        >
          <Text style={styles.sortBtnText}>{sortAsc ? "A-Z ↓" : "Z-A ↑"}</Text>
        </TouchableOpacity>
      </View>

      {/* Daftar Komponen FlatList */}
      <FlatList
        data={processedUsers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderUserCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#0D8ABC"]}
          />
        }
        /* Kondisi Kosong / Empty State (Level 2) */
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>Perusahaan Tidak Ditemukan</Text>
            <Text style={styles.emptyDesc}>
              Kata kunci "{searchQuery}" tidak cocok dengan data mana pun.
            </Text>
          </View>
        }
      />

      {/* =============================================================== */}
      {/* MODAL POP-UP VISUALISASI INFORMASI PERUSAHAAN & LOKASI */}
      {/* =============================================================== */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={selectedUser !== null}
        onRequestClose={() => setSelectedUser(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {selectedUser && (
              <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                {/* Gambar Gedung Resolusi Tinggi */}
                <Image
                  source={{
                    uri: `https://picsum.photos/seed/officebuilding${selectedUser.id}/600/350`,
                  }}
                  style={styles.modalHeroImage}
                  resizeMode="cover"
                />

                <View style={styles.modalBody}>
                  <View style={styles.modalHandleBar} />
                  <Text style={styles.modalCompanyHeader}>
                    {selectedUser.company.name}
                  </Text>
                  <Text style={styles.modalCatchphrase}>
                    "{selectedUser.company.catchPhrase}"
                  </Text>

                  <View style={styles.divider} />

                  <Text style={styles.sectionTitle}>
                    🏢 Profil & Operasional
                  </Text>
                  <Text style={styles.detailItem}>
                    • Bidang Bisnis:{" "}
                    <Text style={styles.boldText}>
                      {selectedUser.company.bs}
                    </Text>
                  </Text>
                  <Text style={styles.detailItem}>
                    • Penanggung Jawab:{" "}
                    <Text style={styles.boldText}>{selectedUser.name}</Text> (
                    {selectedUser.username})
                  </Text>
                  <Text style={styles.detailItem}>
                    • Kontak Email:{" "}
                    <Text style={styles.boldText}>{selectedUser.email}</Text>
                  </Text>
                  <Text style={styles.detailItem}>
                    • Telepon Kantor:{" "}
                    <Text style={styles.boldText}>{selectedUser.phone}</Text>
                  </Text>
                  <Text style={styles.detailItem}>
                    • Website Resmi:{" "}
                    <Text style={styles.linkText}>
                      www.{selectedUser.website}
                    </Text>
                  </Text>

                  <View style={styles.divider} />

                  <Text style={styles.sectionTitle}>
                    📍 Informasi Alamat Lengkap
                  </Text>
                  <View style={styles.locationCard}>
                    <Text style={styles.locationStreet}>
                      🛣️ {selectedUser.address.street},{" "}
                      {selectedUser.address.suite}
                    </Text>
                    <Text style={styles.locationCity}>
                      🏙️ Kota {selectedUser.address.city} — Pos:{" "}
                      {selectedUser.address.zipcode}
                    </Text>
                    <View style={styles.geoBadge}>
                      <Text style={styles.geoText}>
                        🛰️ GPS: Lat {selectedUser.address.geo.lat}, Lng{" "}
                        {selectedUser.address.geo.lng}
                      </Text>
                    </View>
                  </View>

                  {/* Tombol Tutup */}
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={() => setSelectedUser(null)}
                  >
                    <Text style={styles.closeBtnText}>Tutup Panel Detail</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// =====================================================================
// DESAIN UI STYLING (MODERN, CLEAN, ANTI-ERROR ANDROID)
// =====================================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F6F8",
    paddingTop: Platform.OS === "android" ? 35 : 0,
  },
  centerScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F4F6F8",
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#161C24",
    marginTop: 16,
  },
  stateSub: {
    fontSize: 13,
    color: "#637381",
    textAlign: "center",
    marginTop: 4,
  },
  header: { paddingHorizontal: 20, paddingBottom: 15, paddingTop: 10 },
  headerTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#161C24",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    color: "#637381",
    fontWeight: "600",
    marginTop: 2,
  },
  toolbar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    fontSize: 14,
    color: "#1E293B",
  },
  sortBtn: {
    backgroundColor: "#0D8ABC",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  sortBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  listContent: { paddingHorizontal: 20, paddingBottom: 30 },

  // Styling Kartu Utama
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    elevation: 3,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  buildingImage: {
    width: 78,
    height: 78,
    borderRadius: 12,
    backgroundColor: "#E2E8F0", // Pemancing memori grafis Android Fresco
    marginRight: 14,
  },
  cardInfo: { flex: 1 },
  companyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0D8ABC",
    marginBottom: 3,
  },
  nameText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 2,
  },
  emailText: { fontSize: 12, color: "#64748B", marginBottom: 10 },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cityBadge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#475569" },
  actionBadge: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  actionBadgeText: { fontSize: 11, fontWeight: "700", color: "#0284C7" },

  // Styling Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "88%",
    overflow: "hidden",
  },
  modalHeroImage: { width: "100%", height: 210, backgroundColor: "#CBD5E1" },
  modalBody: { padding: 24, alignItems: "center" },
  modalHandleBar: {
    width: 40,
    height: 5,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
    marginBottom: 16,
  },
  modalCompanyHeader: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
    textAlign: "center",
  },
  modalCatchphrase: {
    fontSize: 13,
    fontStyle: "italic",
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 16,
  },
  sectionTitle: {
    width: "100%",
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 10,
  },
  detailItem: {
    width: "100%",
    fontSize: 13.5,
    color: "#334155",
    marginBottom: 6,
    lineHeight: 20,
  },
  boldText: { fontWeight: "700", color: "#0F172A" },
  linkText: {
    fontWeight: "700",
    color: "#0284C7",
    textDecorationLine: "underline",
  },
  locationCard: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
  },
  locationStreet: { fontSize: 14, fontWeight: "700", color: "#1E293B" },
  locationCity: { fontSize: 13, color: "#475569" },
  geoBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  geoText: { fontSize: 11.5, color: "#0369A1", fontWeight: "700" },
  closeBtn: {
    width: "100%",
    backgroundColor: "#0F172A",
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 24,
    marginBottom: 10,
  },
  closeBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },

  // Styling State Error & Kosong
  errorIcon: { fontSize: 52, marginBottom: 8 },
  errorTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  errorMessage: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 22,
    paddingHorizontal: 20,
  },
  retryBtn: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 10,
  },
  retryBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  emptyBox: { alignItems: "center", marginTop: 70, paddingHorizontal: 30 },
  emptyIcon: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: "#1E293B" },
  emptyDesc: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },
});
