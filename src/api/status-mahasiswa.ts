import useSWR from 'swr';
import type { Mahasiswa, StatusMahasiswaData, StatusMahasiswaFilters } from 'types/status-mahasiswa';
import { fetcher } from 'utils/axios';

/**
 * Hook untuk mendapatkan data status mahasiswa
 */
export function useStatusMahasiswa(filters?: StatusMahasiswaFilters) {
  const params = new URLSearchParams();

  if (filters?.status && filters.status !== 'Semua') {
    params.append('status', filters.status);
  }
  if (filters?.search) {
    params.append('search', filters.search);
  }
  if (filters?.page) {
    params.append('page', filters.page.toString());
  }
  if (filters?.pageSize) {
    params.append('pageSize', filters.pageSize.toString());
  }

  const queryString = params.toString();
  const url = `/api/status-mahasiswa${queryString ? `?${queryString}` : ''}`;

  const { data, error, isLoading, mutate } = useSWR<StatusMahasiswaData>(url, fetcher);

  return {
    data,
    error,
    isLoading,
    mutate
  };
}

/**
 * Mock data untuk development
 * TODO: Replace dengan real API call
 */
export function useMockStatusMahasiswa(filters?: StatusMahasiswaFilters): {
  data: StatusMahasiswaData | undefined;
  error: any;
  isLoading: boolean;
  mutate: () => void;
} {
  // Parse data dari Excel
  const rawData: Mahasiswa[] = [
    {
      nim: '1401182217',
      nama: 'YULI LESTARI',
      programStudi: 'S1 Administrasi Bisnis',
      tanggalKeluar: '02-Jan-22',
      status: 'Lulus',
      jenis: 'Lulus'
    },
    {
      nim: '1301194143/IFNU TSAQBIL',
      nama: 'IFNU TSAQBIL',
      programStudi: 'S1 Informatika',
      tanggalKeluar: '28-Aug-22',
      status: 'Lulus',
      jenis: 'Lulus'
    },
    {
      nim: '6706134009',
      nama: 'PUTRI AINUN ZARIYAH',
      programStudi: 'D3 Komputerisasi Akuntansi',
      tanggalKeluar: '30-Aug-22',
      status: 'Lulus',
      jenis: 'Lulus'
    },
    {
      nim: '1381183203/NAZILA YUSRINA',
      nama: 'NAZILA YUSRINA',
      programStudi: 'D3 Rekayasa Perangkat Lunak - pindah jalur D4',
      tanggalKeluar: '04-May-22',
      status: 'Mutasi',
      jenis: 'Mutasi'
    },
    {
      nim: '1381183203/ALYSYA APRILIANA',
      nama: 'ALYSYA APRILIANA',
      programStudi: 'S1 Administrasi Bisnis',
      tanggalKeluar: '02-Jan-22',
      status: 'Lulus',
      jenis: 'Lulus'
    },
    {
      nim: '1381183207/NITA WARDANA PUSPA',
      nama: 'NITA WARDANA PUSPA',
      programStudi: 'S1 Administrasi Bisnis',
      tanggalKeluar: '07-Mar-22',
      status: 'Lulus',
      jenis: 'Lulus'
    },
    {
      nim: '1381183217/EKA DIANA SULISTIOWAT',
      nama: 'EKA DIANA SULISTIOWAT',
      programStudi: 'S1 Administrasi Bisnis',
      tanggalKeluar: '07-Nov-22',
      status: 'Lulus',
      jenis: 'Lulus'
    },
    {
      nim: '9383128011/ALRAIS BAHSOAN RAISI',
      nama: 'ALRAIS BAHSOAN RAISI',
      programStudi: 'D3 Bisnis Logistik',
      tanggalKeluar: '23-Jan-22',
      status: 'Mutasi',
      jenis: 'Mutasi'
    },
    {
      nim: '9383149001/KHOIRUL FAHMI',
      nama: 'KHOIRUL FAHMI',
      programStudi: 'D3 Bisnis Logistik',
      tanggalKeluar: '08-Dec-22',
      status: 'Mengundurkan Diri',
      jenis: 'Mengundurkan Diri'
    },
    {
      nim: '9383149009/BAGUS TYAS NUGROHO',
      programStudi: 'D3 Bisnis Logistik',
      tanggalKeluar: '08-Dec-22',
      status: 'Mengundurkan Diri',
      jenis: 'Mengundurkan Diri',
      nama: 'BAGUS TYAS NUGROHO'
    },
    {
      nim: '6706213141',
      nama: 'FERDIANSYAH RAJADI ACHO',
      programStudi: 'D3 Rekayasa Perangkat Lunak',
      tanggalKeluar: '30-Mar-22',
      status: 'Mengundurkan Diri',
      jenis: 'Mengundurkan Diri'
    },
    {
      nim: '6706171018',
      nama: 'HINDY NARIS PUTRI',
      programStudi: 'D3 Teknik Informatika',
      tanggalKeluar: '05-Aug-22',
      status: 'Mutasi',
      jenis: 'Mutasi'
    },
    {
      nim: '1301193121',
      nama: 'PETER HILARIUS SIALLAGAN',
      programStudi: 'S1 Teknologi Informasi',
      tanggalKeluar: '09-Nov-22',
      status: 'Mengundurkan Diri',
      jenis: 'Mengundurkan Diri'
    },
    {
      nim: '1301174121',
      nama: 'NURUL AULIA AGUSTIN',
      programStudi: 'S1 Informatika',
      tanggalKeluar: '30-Aug-22',
      status: 'Lulus',
      jenis: 'Lulus'
    },
    {
      nim: '1401160352',
      nama: 'FARID MOCHAMAD SALMAN',
      programStudi: 'S1 Manajemen',
      tanggalKeluar: '02-Mar-22',
      status: 'Mutasi',
      jenis: 'Mutasi'
    }
  ];

  // Filter data
  let filteredData = [...rawData];

  if (filters?.status && filters.status !== 'Semua') {
    filteredData = filteredData.filter((m) => m.status === filters.status);
  }

  if (filters?.search) {
    const search = filters.search.toLowerCase();
    filteredData = filteredData.filter((m) => m.nama.toLowerCase().includes(search) || m.nim.includes(search));
  }

  // Hitung statistik
  const totalLulus = rawData.filter((m) => m.status === 'Lulus').length;
  const totalMutasi = rawData.filter((m) => m.status === 'Mutasi').length;
  const totalMengundurkanDiri = rawData.filter((m) => m.status === 'Mengundurkan Diri').length;

  // Hitung distribusi per prodi
  const prodiMap = new Map<string, { lulus: number; mutasi: number; do: number }>();

  rawData.forEach((m) => {
    const prodi = m.programStudi.split(' - ')[0]; // Ambil nama prodi sebelum ' - '
    if (!prodiMap.has(prodi)) {
      prodiMap.set(prodi, { lulus: 0, mutasi: 0, do: 0 });
    }
    const stats = prodiMap.get(prodi)!;
    if (m.status === 'Lulus') stats.lulus++;
    else if (m.status === 'Mutasi') stats.mutasi++;
    else if (m.status === 'Mengundurkan Diri') stats.do++;
  });

  const distribusiProdi = Array.from(prodiMap.entries()).map(([prodi, stats]) => ({
    namaProdi: prodi,
    totalMahasiswa: stats.lulus + stats.mutasi + stats.do,
    jumlahLulus: stats.lulus,
    jumlahMutasi: stats.mutasi,
    jumlahMengundurkanDiri: stats.do
  }));

  // Generate tren bulanan (mock data)
  const trenBulanan = [
    { bulan: 'Mar', jumlah: 12 },
    { bulan: 'Apr', jumlah: 18 },
    { bulan: 'Mei', jumlah: 14 },
    { bulan: 'Jun', jumlah: 25 },
    { bulan: 'Jul', jumlah: 22 },
    { bulan: 'Agu', jumlah: 38 },
    { bulan: 'Sep', jumlah: 32 },
    { bulan: 'Okt', jumlah: 45 }
  ];

  // Pagination
  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 6;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  const mockData: StatusMahasiswaData = {
    statistik: {
      totalLulus,
      totalMutasi,
      totalMengundurkanDiri,
      perubahanLulus: 12,
      perubahanMutasi: 0,
      perubahanMengundurkanDiri: -2
    },
    distribusiProdi,
    trenBulanan,
    mahasiswa: paginatedData,
    totalData: filteredData.length
  };

  return {
    data: mockData,
    error: null,
    isLoading: false,
    mutate: () => {}
  };
}
