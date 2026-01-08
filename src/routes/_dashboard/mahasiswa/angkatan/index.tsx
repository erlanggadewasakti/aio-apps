import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, useReactTable } from '@tanstack/react-table';
import ReactApexChart, { Props as ChartProps } from 'react-apexcharts';
import { LabelKeyObject } from 'react-csv/lib/core';

// icons
import { Eye, People, TicketStar, UserRemove, UserTick } from 'iconsax-react';

// project-imports
import Grid from '@mui/material/Grid';
import MainCard from 'components/MainCard';
import { CSVExport, DebouncedInput, TablePagination } from 'components/third-party/react-table';

// types
interface StudentData {
  no: number;
  nim: string;
  name: string;
  program: string;
  entryDate: string;
  status: 'AKTIF' | 'LULUS' | 'MENGUNDURKAN_DIRI' | 'DO';
  registrationType: string;
  entryFee: number;
  gender: 'L' | 'P';
  syncStatus: 'synced' | 'pending';
}

// mock data
const studentsData: StudentData[] = [
  {
    no: 1,
    nim: '1101200009',
    name: 'YAZMAN ZIA THIRAFI',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 60150000,
    gender: 'L',
    syncStatus: 'synced'
  },
  {
    no: 2,
    nim: '1101200015',
    name: 'RADJA LUIS CHARLI DAMI',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 60150000,
    gender: 'L',
    syncStatus: 'synced'
  },
  {
    no: 3,
    nim: '1101200026',
    name: 'IFBRIAN PRADANA',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 40150000,
    gender: 'L',
    syncStatus: 'synced'
  },
  {
    no: 4,
    nim: '1101200036',
    name: 'PUTRI INTAN AMALIA DAHLAN',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 40150000,
    gender: 'P',
    syncStatus: 'synced'
  },
  {
    no: 5,
    nim: '1101200062',
    name: 'DEFITRIANA FARDIYANTI',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'LULUS',
    registrationType: 'Peserta didik baru',
    entryFee: 74150000,
    gender: 'P',
    syncStatus: 'synced'
  },
  {
    no: 6,
    nim: '1101200069',
    name: 'DANAR PRAMUDIYANSYAH',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 42150000,
    gender: 'L',
    syncStatus: 'pending'
  },
  {
    no: 1,
    nim: '1101200009',
    name: 'YAZMAN ZIA THIRAFI',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 60150000,
    gender: 'L',
    syncStatus: 'synced'
  },
  {
    no: 2,
    nim: '1101200015',
    name: 'RADJA LUIS CHARLI DAMI',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 60150000,
    gender: 'L',
    syncStatus: 'synced'
  },
  {
    no: 3,
    nim: '1101200026',
    name: 'IFBRIAN PRADANA',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 40150000,
    gender: 'L',
    syncStatus: 'synced'
  },
  {
    no: 4,
    nim: '1101200036',
    name: 'PUTRI INTAN AMALIA DAHLAN',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 40150000,
    gender: 'P',
    syncStatus: 'synced'
  },
  {
    no: 5,
    nim: '1101200062',
    name: 'DEFITRIANA FARDIYANTI',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'LULUS',
    registrationType: 'Peserta didik baru',
    entryFee: 74150000,
    gender: 'P',
    syncStatus: 'synced'
  },
  {
    no: 6,
    nim: '1101200069',
    name: 'DANAR PRAMUDIYANSYAH',
    program: 'S1 Teknik Telekomunikasi',
    entryDate: '01-Aug-20',
    status: 'AKTIF',
    registrationType: 'Peserta didik baru',
    entryFee: 42150000,
    gender: 'L',
    syncStatus: 'pending'
  }
];

function DaftarMahasiswaPerAngkatan() {
  const theme = useTheme();
  const [selectedProgram, setSelectedProgram] = useState('S1 Teknik Telekomunikasi');
  const [globalFilter, setGlobalFilter] = useState('');

  const data = useMemo(() => studentsData, []);

  // Horizontal Bar Chart Options (Distribusi per Prodi)
  const [barOptions, setBarOptions] = useState<ChartProps>({
    chart: {
      type: 'bar',
      height: 280,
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
      enabled: true,
      formatter: function (val: number) {
        return val + '%';
      },
      style: {
        fontSize: '12px',
        fontWeight: 600,
        colors: ['#fff']
      }
    },
    xaxis: {
      categories: ['S1 Teknik Telekomunikasi', 'S1 Informatika', 'S1 Sistem Informasi', 'Lainnya'],
      labels: {
        style: {
          colors: theme.palette.text.secondary
        },
        formatter: function (val: string) {
          return val + '%';
        }
      },
      max: 100
    },
    yaxis: {
      labels: {
        style: {
          colors: theme.palette.text.secondary,
          fontSize: '12px'
        }
      }
    },
    colors: [theme.palette.primary.main, theme.palette.info.main, theme.palette.secondary.main, theme.palette.grey[400]],
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 3
    },
    tooltip: {
      y: {
        formatter: function (val: number, opts: any) {
          const counts = [558, 372, 186, 124];
          return val + '% (' + counts[opts.dataPointIndex] + ' mahasiswa)';
        }
      }
    },
    legend: {
      show: false
    }
  });

  // Donut Chart Options (Status Mahasiswa)
  const [donutOptions, setDonutOptions] = useState<ChartProps>({
    chart: {
      type: 'donut',
      height: 280
    },
    labels: ['Aktif', 'Lulus', 'Cuti/DO'],
    colors: [theme.palette.primary.main, theme.palette.success.main, theme.palette.warning.main],
    legend: {
      show: false
    },
    dataLabels: {
      enabled: false
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '14px',
              fontWeight: 500,
              color: theme.palette.text.secondary,
              offsetY: -10
            },
            value: {
              show: true,
              fontSize: '24px',
              fontWeight: 700,
              color: theme.palette.text.primary,
              offsetY: 10,
              formatter: (val: string) => val
            },
            total: {
              show: true,
              label: 'Total',
              fontSize: '14px',
              fontWeight: 500,
              color: theme.palette.text.secondary,
              formatter: function (w: any) {
                return '1,240';
              }
            }
          }
        }
      }
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val}%`
      }
    }
  });

  useEffect(() => {
    setBarOptions((prev) => ({
      ...prev,
      colors: [theme.palette.primary.main, theme.palette.info.main, theme.palette.secondary.main, theme.palette.grey[400]],
      grid: {
        borderColor: theme.palette.divider,
        strokeDashArray: 3
      }
    }));
    setDonutOptions((prev) => ({
      ...prev,
      colors: [theme.palette.primary.main, theme.palette.success.main, theme.palette.warning.main],
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '14px',
                fontWeight: 500,
                color: theme.palette.text.secondary,
                offsetY: -10
              },
              value: {
                show: true,
                fontSize: '24px',
                fontWeight: 700,
                color: theme.palette.text.primary,
                offsetY: 10,
                formatter: (val: string) => val
              },
              total: {
                show: true,
                label: 'Total',
                fontSize: '14px',
                fontWeight: 500,
                color: theme.palette.text.secondary,
                formatter: function (w: any) {
                  return '1,240';
                }
              }
            }
          }
        }
      }
    }));
  }, [theme]);

  // Chart data
  const barSeries = [
    {
      name: 'Persentase',
      data: [45, 30, 15, 10]
    }
  ];

  const donutSeries = [87, 8, 5];

  const getStatusColor = (status: StudentData['status']) => {
    switch (status) {
      case 'AKTIF':
        return 'success';
      case 'LULUS':
        return 'info';
      case 'MENGUNDURKAN_DIRI':
        return 'warning';
      case 'DO':
        return 'error';
      default:
        return 'default';
    }
  };

  const columns = useMemo<ColumnDef<StudentData>[]>(
    () => [
      {
        header: 'No',
        accessorKey: 'no',
        meta: { align: 'center' },
        cell: ({ row }) => row.index + 1,
        size: 60
      },
      {
        header: 'NIM',
        accessorKey: 'nim',
        cell: ({ getValue }) => <span style={{ fontFamily: 'monospace' }}>{getValue() as string}</span>,
        size: 120
      },
      {
        header: 'Nama Mahasiswa',
        accessorKey: 'name',
        cell: ({ getValue }) => <span style={{ fontWeight: 600 }}>{getValue() as string}</span>
      },
      {
        header: 'Program Studi',
        accessorKey: 'program'
      },
      {
        header: 'Tgl Masuk',
        accessorKey: 'entryDate',
        size: 100
      },
      {
        header: 'Status',
        accessorKey: 'status',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const status = getValue() as StudentData['status'];
          return <Chip label={status} color={getStatusColor(status)} size="small" />;
        },
        size: 100
      },
      {
        header: 'Jenis Daftar',
        accessorKey: 'registrationType'
      },
      {
        header: 'JK',
        accessorKey: 'gender',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const gender = getValue() as string;
          return <span style={{ color: gender === 'P' ? '#dc2626' : 'inherit' }}>{gender}</span>;
        },
        size: 60
      },
      {
        header: 'Sync',
        accessorKey: 'syncStatus',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const syncStatus = getValue() as string;
          return (
            <Chip
              label={syncStatus === 'synced' ? 'Sync' : 'Pending'}
              color={syncStatus === 'synced' ? 'info' : 'warning'}
              size="small"
              variant="outlined"
            />
          );
        },
        size: 100
      },
      {
        header: 'Action',
        meta: { align: 'center' },
        cell: () => (
          <Button variant="contained" size="small" startIcon={<Eye size={16} color="#ffffff" />}>
            Detail
          </Button>
        ),
        size: 120
      }
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    initialState: {
      pagination: { pageSize: 10 }
    }
  });

  const headers: LabelKeyObject[] = [];
  table.getAllColumns().map((column) => {
    const accessorKey = (column.columnDef as { accessorKey?: string }).accessorKey;
    if (accessorKey) {
      headers.push({
        label: typeof column.columnDef.header === 'string' ? column.columnDef.header : '#',
        key: accessorKey
      });
    }
  });

  return (
    <Box>
      {/* Header Section */}
      <MainCard
        sx={{
          mb: 3
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Periode: 2020 | Data Per: 12 August 2024
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              Angkatan 2020
            </Typography>
          </Box>
          <Stack direction="row" gap={1.5}>
            <Select value={selectedProgram} onChange={(e) => setSelectedProgram(e.target.value)} size="small" sx={{ minWidth: 250 }}>
              <MenuItem value="S1 Teknik Telekomunikasi">S1 Teknik Telekomunikasi</MenuItem>
              <MenuItem value="S1 Informatika">S1 Informatika</MenuItem>
              <MenuItem value="S1 Desain Komunikasi Visual">S1 Desain Komunikasi Visual</MenuItem>
            </Select>
            <Select value={2020} size="small">
              <MenuItem value="2020">2020</MenuItem>
              <MenuItem value="2021">2021</MenuItem>
              <MenuItem value="2022">2022</MenuItem>
            </Select>
          </Stack>
        </Stack>
      </MainCard>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard
            sx={{
              borderLeft: 4,
              borderLeftColor: 'primary.main',
              '&:hover': { boxShadow: 4 }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>
                  Total Mahasiswa
                </Typography>
                <Typography variant="h3" fontWeight={700} mt={1}>
                  1,240
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: 'skyblue',
                  color: 'skyblue'
                }}
              >
                <People size={28} color="white" variant="Bulk" />
              </Box>
            </Stack>
          </MainCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard
            sx={{
              borderLeft: 4,
              borderLeftColor: 'success.main',
              '&:hover': { boxShadow: 4 }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>
                  Mahasiswa Aktif
                </Typography>
                <Typography variant="h3" fontWeight={700} mt={1}>
                  1,085
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: 'green',
                  color: 'green'
                }}
              >
                <UserTick size={28} color="white" variant="Bulk" />
              </Box>
            </Stack>
          </MainCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard
            sx={{
              borderLeft: 4,
              borderLeftColor: 'warning.main',
              '&:hover': { boxShadow: 4 }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>
                  Mahasiswa Lulus
                </Typography>
                <Typography variant="h3" fontWeight={700} mt={1}>
                  142
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: 'orange',
                  color: 'orange  '
                }}
              >
                <TicketStar size={28} color="white" variant="Bulk" />
              </Box>
            </Stack>
          </MainCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MainCard
            sx={{
              borderLeft: 4,
              borderLeftColor: 'error.main',
              '&:hover': { boxShadow: 4 }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>
                  Mengundurkan Diri
                </Typography>
                <Typography variant="h3" fontWeight={700} mt={1}>
                  13
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: 'salmon',
                  color: 'salmon'
                }}
              >
                <UserRemove size={28} color="white" variant="Bulk" />
              </Box>
            </Stack>
          </MainCard>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <MainCard title="Distribusi Mahasiswa per Prodi">
            <Box sx={{ mt: 1 }}>
              <ReactApexChart options={barOptions} series={barSeries} type="bar" height={280} />
            </Box>
            <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3, flexWrap: 'wrap', gap: 1 }}>
              <Stack direction="row" alignItems="center" gap={1}>
                <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: 'primary.main' }} />
                <Typography variant="caption">S1 Teknik Telekomunikasi: 558</Typography>
              </Stack>
              <Stack direction="row" alignItems="center" gap={1}>
                <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: 'info.main' }} />
                <Typography variant="caption">S1 Informatika: 372</Typography>
              </Stack>
              <Stack direction="row" alignItems="center" gap={1}>
                <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: 'secondary.main' }} />
                <Typography variant="caption">S1 Sistem Informasi: 186</Typography>
              </Stack>
              <Stack direction="row" alignItems="center" gap={1}>
                <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: 'grey.400' }} />
                <Typography variant="caption">Lainnya: 124</Typography>
              </Stack>
            </Stack>
          </MainCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <MainCard title="Status Mahasiswa">
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <ReactApexChart options={donutOptions} series={donutSeries} type="donut" height={280} />
            </Box>

            <Stack spacing={1.5} width="100%" sx={{ mt: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" alignItems="center" gap={1}>
                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'primary.main' }} />
                  <Typography variant="body2">Aktif</Typography>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  87% (1,085)
                </Typography>
              </Stack>

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" alignItems="center" gap={1}>
                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'success.main' }} />
                  <Typography variant="body2">Lulus</Typography>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  8% (142)
                </Typography>
              </Stack>

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" alignItems="center" gap={1}>
                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'warning.main' }} />
                  <Typography variant="body2">Cuti/DO</Typography>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  5% (13)
                </Typography>
              </Stack>
            </Stack>
          </MainCard>
        </Grid>
      </Grid>

      {/* Table Section */}
      <MainCard content={false}>
        <Box p={3} borderBottom={1} borderColor="divider">
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
            <Typography variant="h5" fontWeight={700}>
              Detail Data Mahasiswa
            </Typography>
            <Stack direction="row" gap={1.5}>
              <DebouncedInput
                value={globalFilter ?? ''}
                onFilterChange={(value) => setGlobalFilter(String(value))}
                placeholder="Filter Nama/NIM..."
                size="small"
                sx={{ width: { xs: '100%', sm: 250 } }}
              />
              <CSVExport
                {...{
                  data: table.getRowModel().rows.map((d) => d.original),
                  headers,
                  filename: 'daftar-mahasiswa.csv'
                }}
              />
            </Stack>
          </Stack>
        </Box>

        <TableContainer>
          <Table sx={{ minWidth: 1200 }}>
            <TableHead>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableCell
                      key={header.id}
                      {...header.column.columnDef.meta}
                      sx={{
                        fontWeight: 600,
                        fontSize: 11,
                        textTransform: 'uppercase',
                        ...((header.column.columnDef.meta as any)?.sx || {})
                      }}
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    '&:hover': {
                      bgcolor: 'primary.lighter'
                    }
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} {...cell.column.columnDef.meta}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Divider />
        <Box p={2}>
          <TablePagination
            {...{
              setPageSize: table.setPageSize,
              setPageIndex: table.setPageIndex,
              getState: table.getState,
              getPageCount: table.getPageCount,
              initialPageSize: 10
            }}
          />
        </Box>
      </MainCard>
    </Box>
  );
}

export const Route = createFileRoute('/_dashboard/mahasiswa/angkatan/')({
  component: DaftarMahasiswaPerAngkatan
});
