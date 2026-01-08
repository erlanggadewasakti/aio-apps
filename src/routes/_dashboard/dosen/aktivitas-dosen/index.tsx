import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';

// material-ui
import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';

// third-party
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, useReactTable } from '@tanstack/react-table';
import ReactApexChart, { Props as ChartProps } from 'react-apexcharts';

// project-imports
import MainCard from 'components/MainCard';
import { DebouncedInput, TablePagination } from 'components/third-party/react-table';

// icons
import { TrendingUp } from '@mui/icons-material';
import { Book, Calendar, CalendarTick, FilterSearch, People } from 'iconsax-react';

export const Route = createFileRoute('/_dashboard/dosen/aktivitas-dosen/')({
  component: AktivitasMengajarDosen
});

// Types
interface AktivitasDosenData {
  no: number;
  nidn: string;
  namaDosen: string;
  programStudi: string;
  mataKuliah: string;
  kelas: string;
  sks: number;
  pertemuanRencana: number;
  pertemuanRealisasi: number;
  status: 'Lengkap' | 'Belum Lengkap' | 'Dalam Proses';
}

// Mock Data
const aktivitasDosenData: AktivitasDosenData[] = [
  {
    no: 1,
    nidn: '406618291',
    namaDosen: 'SINUNG SUAKANTO',
    programStudi: 'S1 Sistem Informasi',
    mataKuliah: 'Manajemen Proyek',
    kelas: 'SI-42-01',
    sks: 3,
    pertemuanRencana: 16,
    pertemuanRealisasi: 16,
    status: 'Lengkap'
  },
  {
    no: 2,
    nidn: '424679183',
    namaDosen: 'ARJA ARI RAZI',
    programStudi: 'S1 Desain Komunikasi Visual',
    mataKuliah: 'Studio Advertising I',
    kelas: 'DKV-3A',
    sks: 4,
    pertemuanRencana: 16,
    pertemuanRealisasi: 16,
    status: 'Lengkap'
  },
  {
    no: 3,
    nidn: '408614251',
    namaDosen: 'ONANG SARINANTO',
    programStudi: 'S1 Sistem Informasi',
    mataKuliah: 'Sistem Informasi',
    kelas: 'SI-11-01',
    sks: 3,
    pertemuanRencana: 16,
    pertemuanRealisasi: 14,
    status: 'Dalam Proses'
  },
  {
    no: 4,
    nidn: '408614251',
    namaDosen: 'ONANG SARINANTO',
    programStudi: 'S1 DKV',
    mataKuliah: 'Manajemen Proyek',
    kelas: 'DKV-42-01',
    sks: 3,
    pertemuanRencana: 16,
    pertemuanRealisasi: 12,
    status: 'Dalam Proses'
  },
  {
    no: 5,
    nidn: '408614253',
    namaDosen: 'ANDI MI RAZI',
    programStudi: 'S1 Desain Komunikasi Visual',
    mataKuliah: 'Video Editing',
    kelas: 'DKV-3A',
    sks: 2,
    pertemuanRencana: 16,
    pertemuanRealisasi: 10,
    status: 'Belum Lengkap'
  },
  {
    no: 6,
    nidn: '408614254',
    namaDosen: 'BUDI SANTOSO',
    programStudi: 'S1 Informatika',
    mataKuliah: 'Pemrograman Web',
    kelas: 'IF-21-02',
    sks: 3,
    pertemuanRencana: 16,
    pertemuanRealisasi: 15,
    status: 'Dalam Proses'
  }
];

function AktivitasMengajarDosen() {
  const theme = useTheme();
  const [globalFilter, setGlobalFilter] = useState('');
  const [selectedProdi, setSelectedProdi] = useState('Semua Prodi');

  // Bar Chart Options - Mata Kuliah per Prodi
  const [barOptions, setBarOptions] = useState<ChartProps>({
    chart: {
      type: 'bar',
      height: 350,
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 4,
        barHeight: '70%'
      }
    },
    dataLabels: {
      enabled: false
    },
    xaxis: {
      categories: [
        'S1 Sist. Informasi',
        'S1 DKV',
        'S1 Manajemen',
        'S1 Teknik Industri',
        'S1 Informatika',
        'S1 Teknik Elektro',
        'D3 Manajemen'
      ],
      labels: {
        style: {
          colors: theme.palette.text.secondary
        }
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: theme.palette.text.secondary,
          fontSize: '12px'
        }
      }
    },
    colors: [theme.palette.primary.main],
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 3
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} mata kuliah`
      }
    }
  });

  // Line Chart Options - Tren Realisasi Pertemuan
  const [lineOptions, setLineOptions] = useState<ChartProps>({
    chart: {
      type: 'line',
      height: 350,
      toolbar: {
        show: false
      }
    },
    stroke: {
      curve: 'smooth',
      width: 3
    },
    dataLabels: {
      enabled: false
    },
    xaxis: {
      categories: ['1', '2', '3', '4', '5', '6', '7', '8'],
      labels: {
        style: {
          colors: theme.palette.text.secondary
        }
      },
      title: {
        text: 'Minggu'
      }
    },
    yaxis: {
      min: 810,
      max: 880,
      tickAmount: 7,
      labels: {
        style: {
          colors: theme.palette.text.secondary
        }
      }
    },
    colors: [theme.palette.info.main, theme.palette.success.main],
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 3
    },
    legend: {
      show: false
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} pertemuan`
      }
    }
  });

  useEffect(() => {
    setBarOptions((prev) => ({
      ...prev,
      colors: [theme.palette.primary.main],
      grid: {
        borderColor: theme.palette.divider,
        strokeDashArray: 3
      }
    }));

    setLineOptions((prev) => ({
      ...prev,
      colors: [theme.palette.info.main, theme.palette.success.main],
      grid: {
        borderColor: theme.palette.divider,
        strokeDashArray: 3
      }
    }));
  }, [theme]);

  // Chart Data
  const barSeries = [
    {
      name: 'Jumlah Mata Kuliah',
      data: [58, 46, 50, 38, 45, 42, 28]
    }
  ];

  const lineSeries = [
    {
      name: 'Rencana',
      data: [820, 840, 850, 855, 858, 862, 868, 870]
    },
    {
      name: 'Realisasi',
      data: [815, 835, 845, 852, 860, 830, 845, 865]
    }
  ];

  const getStatusColor = (status: AktivitasDosenData['status']): 'success' | 'warning' | 'error' => {
    switch (status) {
      case 'Lengkap':
        return 'success';
      case 'Dalam Proses':
        return 'warning';
      case 'Belum Lengkap':
        return 'error';
      default:
        return 'success';
    }
  };

  const columns = useMemo<ColumnDef<AktivitasDosenData>[]>(
    () => [
      {
        header: 'No',
        accessorKey: 'no',
        meta: { align: 'center' },
        size: 60
      },
      {
        header: 'NIDN',
        accessorKey: 'nidn',
        size: 120
      },
      {
        header: 'Nama Dosen',
        accessorKey: 'namaDosen',
        size: 180
      },
      {
        header: 'Program Studi',
        accessorKey: 'programStudi',
        size: 180
      },
      {
        header: 'Mata Kuliah',
        accessorKey: 'mataKuliah',
        size: 180
      },
      {
        header: 'Kelas',
        accessorKey: 'kelas',
        meta: { align: 'center' },
        size: 100
      },
      {
        header: 'SKS',
        accessorKey: 'sks',
        meta: { align: 'center' },
        size: 80
      },
      {
        header: 'Pertemuan (Rencana/Realisasi)',
        accessorKey: 'pertemuanRencana',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <Typography variant="body2">
            {row.original.pertemuanRealisasi} / {row.original.pertemuanRencana}
          </Typography>
        ),
        size: 200
      },
      {
        header: 'Status',
        accessorKey: 'status',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const status = getValue() as AktivitasDosenData['status'];
          return <Chip label={status} color={getStatusColor(status)} size="small" />;
        },
        size: 140
      }
    ],
    []
  );

  const table = useReactTable({
    data: aktivitasDosenData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      globalFilter
    },
    onGlobalFilterChange: setGlobalFilter,
    initialState: {
      pagination: {
        pageSize: 10
      }
    }
  });

  return (
    <Box>
      {/* Header */}
      <MainCard sx={{ mb: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h2" fontWeight={700}>
              Aktivitas Mengajar Dosen
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Periode: Ganjil 2023/2024
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              24 September 2024
            </Typography>
          </Stack>
        </Stack>
      </MainCard>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Total Dosen */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard>
            <Stack spacing={1.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase">
                    Total Dosen
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
                    1,245
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.lighter', color: 'primary.main', width: 48, height: 48 }}>
                  <People size={28} variant="Bulk" />
                </Avatar>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <TrendingUp fontSize="small" color="success" />
                <Typography variant="caption" color="success.main" fontWeight={600}>
                  +2.5%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  dari periode lalu
                </Typography>
              </Stack>
            </Stack>
          </MainCard>
        </Grid>

        {/* Total Mata Kuliah */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard>
            <Stack spacing={1.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase">
                    Total Mata Kuliah
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
                    856
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'info.lighter', color: 'info.main', width: 48, height: 48 }}>
                  <Book size={28} variant="Bulk" />
                </Avatar>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Aktif semester ini
              </Typography>
            </Stack>
          </MainCard>
        </Grid>

        {/* Jumlah Pertemuan Rencana */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard>
            <Stack spacing={1.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase">
                    Jumlah Pertemuan Rencana
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
                    13,696
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'secondary.lighter', color: 'secondary.main', width: 48, height: 48 }}>
                  <Calendar size={28} variant="Bulk" />
                </Avatar>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Total target semester
              </Typography>
            </Stack>
          </MainCard>
        </Grid>

        {/* Jumlah Pertemuan Realisasi */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard>
            <Stack spacing={1.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase">
                    Jumlah Pertemuan Realisasi
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
                    12,850
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.lighter', color: 'success.main', width: 48, height: 48 }}>
                  <CalendarTick size={28} variant="Bulk" />
                </Avatar>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="caption" color="success.main" fontWeight={600}>
                  93.8%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tingkat Realisasi
                </Typography>
              </Stack>
            </Stack>
          </MainCard>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Bar Chart - Jumlah Mata Kuliah per Prodi */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <MainCard>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h4">Jumlah Mata Kuliah per Prodi</Typography>
              <IconButton size="small">
                <FilterSearch size={20} />
              </IconButton>
            </Stack>
            <Box sx={{ mt: 2 }}>
              <ReactApexChart options={barOptions} series={barSeries} type="bar" height={350} />
            </Box>
          </MainCard>
        </Grid>

        {/* Line Chart - Tren Realisasi Pertemuan */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <MainCard>
            <Typography variant="h4" sx={{ mb: 2 }}>
              Tren Realisasi Pertemuan (Mingguan)
            </Typography>

            {/* Legend */}
            <Stack direction="row" spacing={3} justifyContent="flex-end" sx={{ mb: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ width: 16, height: 3, bgcolor: 'info.main', borderRadius: 0.5 }} />
                <Typography variant="caption">Rencana</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ width: 16, height: 3, bgcolor: 'success.main', borderRadius: 0.5 }} />
                <Typography variant="caption">Realisasi</Typography>
              </Stack>
            </Stack>

            <Box sx={{ mt: 1 }}>
              <ReactApexChart options={lineOptions} series={lineSeries} type="line" height={350} />
            </Box>
          </MainCard>
        </Grid>
      </Grid>

      {/* Table Section */}
      <MainCard>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Typography variant="h4">Daftar Aktivitas Mengajar</Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <Select value={selectedProdi} onChange={(e) => setSelectedProdi(e.target.value)} size="small" sx={{ minWidth: 200 }}>
              <MenuItem value="Semua Prodi">Semua Prodi</MenuItem>
              <MenuItem value="S1 Sistem Informasi">S1 Sistem Informasi</MenuItem>
              <MenuItem value="S1 Informatika">S1 Informatika</MenuItem>
              <MenuItem value="S1 DKV">S1 DKV</MenuItem>
              <MenuItem value="S1 Manajemen">S1 Manajemen</MenuItem>
            </Select>

            <DebouncedInput
              value={globalFilter ?? ''}
              onFilterChange={(value) => setGlobalFilter(String(value))}
              placeholder="Cari Dosen atau MK..."
              sx={{ minWidth: 250 }}
            />

            <Button variant="outlined" startIcon={<FilterSearch size={18} />}>
              Filter
            </Button>
          </Stack>
        </Stack>

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableCell key={header.id} align={(header.column.columnDef.meta as any)?.align || 'left'}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} hover>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} align={(cell.column.columnDef.meta as any)?.align || 'left'}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}
        >
          <TablePagination
            {...{
              setPageSize: table.setPageSize,
              setPageIndex: table.setPageIndex,
              getState: table.getState,
              getPageCount: table.getPageCount,
              initialPageSize: 10
            }}
          />
        </Stack>
      </MainCard>
    </Box>
  );
}
