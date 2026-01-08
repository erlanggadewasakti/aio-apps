// Types for Status Mahasiswa Dashboard

export type StatusMahasiswa = 'Lulus' | 'Mutasi' | 'Mengundurkan Diri';

export interface Mahasiswa {
  nim: string;
  nama: string;
  programStudi: string;
  tanggalKeluar: string;
  status: StatusMahasiswa;
  jenis: string;
  tanggalKeluar2?: string;
  noSertifikat?: string;
  keterangan?: string;
}

export interface StatistikStatus {
  totalLulus: number;
  totalMutasi: number;
  totalMengundurkanDiri: number;
  perubahanLulus: number; // percentage
  perubahanMutasi: number;
  perubahanMengundurkanDiri: number;
}

export interface DistribusiProdi {
  namaProdi: string;
  totalMahasiswa: number;
  jumlahLulus: number;
  jumlahMutasi: number;
  jumlahMengundurkanDiri: number;
}

export interface TrenBulanan {
  bulan: string;
  jumlah: number;
}

export interface StatusMahasiswaData {
  statistik: StatistikStatus;
  distribusiProdi: DistribusiProdi[];
  trenBulanan: TrenBulanan[];
  mahasiswa: Mahasiswa[];
  totalData: number;
}

export interface StatusMahasiswaFilters {
  status?: StatusMahasiswa | 'Semua';
  search?: string;
  page?: number;
  pageSize?: number;
}
