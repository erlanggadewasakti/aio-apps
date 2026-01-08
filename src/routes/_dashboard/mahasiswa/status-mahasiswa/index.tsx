import { MoreVert, PersonRemove, School, Search, TransferWithinAStation } from '@mui/icons-material';
import {
  Avatar,
  Box,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  Pagination,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { createFileRoute } from '@tanstack/react-router';
import { useMockStatusMahasiswa } from 'api/status-mahasiswa';
import MainCard from 'components/MainCard';
import { useEffect, useState } from 'react';
import ReactApexChart, { Props as ChartProps } from 'react-apexcharts';
import type { StatusMahasiswa as StatusMahasiswaType } from 'types/status-mahasiswa';

export const Route = createFileRoute('/_dashboard/mahasiswa/status-mahasiswa/')({
  component: StatusMahasiswaPage
});

function StatusMahasiswaPage() {
  const theme = useTheme();
  const [filters, setFilters] = useState({
    status: 'Semua' as StatusMahasiswaType | 'Semua',
    search: '',
    page: 1,
    pageSize: 6
  });

  const { data, isLoading } = useMockStatusMahasiswa(filters);

  // Donut Chart Options
  const [donutOptions, setDonutOptions] = useState<ChartProps>({
    chart: {
      type: 'donut',
      height: 280
    },
    labels: ['Lulus', 'Mutasi', 'Mengundurkan Diri'],
    colors: [theme.palette.success.main, theme.palette.warning.main, theme.palette.error.main],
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
                const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                return total.toString();
              }
            }
          }
        }
      }
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} mahasiswa`
      }
    }
  });

  // Bar Chart Options
  const [barOptions, setBarOptions] = useState<ChartProps>({
    chart: {
      type: 'bar',
      height: 300,
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '60%',
        borderRadius: 4
      }
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent']
    },
    xaxis: {
      categories: ['2020', '2021', '2022'],
      labels: {
        style: {
          colors: theme.palette.text.secondary
        }
      }
    },
    yaxis: {
      max: 600,
      tickAmount: 6,
      labels: {
        style: {
          colors: theme.palette.text.secondary
        }
      }
    },
    fill: {
      opacity: 1
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} mahasiswa`
      }
    },
    legend: {
      show: false
    },
    colors: [theme.palette.success.main, theme.palette.warning.main, theme.palette.error.main],
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 3
    }
  });

  useEffect(() => {
    setDonutOptions((prev) => ({
      ...prev,
      colors: [theme.palette.success.main, theme.palette.warning.main, theme.palette.error.main],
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
                  const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                  return total.toString();
                }
              }
            }
          }
        }
      }
    }));
    setBarOptions((prev) => ({
      ...prev,
      colors: [theme.palette.success.main, theme.palette.warning.main, theme.palette.error.main],
      grid: {
        borderColor: theme.palette.divider,
        strokeDashArray: 3
      }
    }));
  }, [theme]);

  const handleStatusChange = (_event: React.SyntheticEvent, newValue: StatusMahasiswaType | 'Semua') => {
    setFilters((prev) => ({ ...prev, status: newValue, page: 1 }));
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: event.target.value, page: 1 }));
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setFilters((prev) => ({ ...prev, page: value }));
  };

  if (isLoading || !data) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <LinearProgress />
      </Box>
    );
  }

  const { statistik, mahasiswa, totalData } = data;
  const totalPages = Math.ceil(totalData / filters.pageSize);
  const startIndex = (filters.page - 1) * filters.pageSize + 1;
  const endIndex = Math.min(filters.page * filters.pageSize, totalData);

  // Calculate percentages for donut chart
  const total = statistik.totalLulus + statistik.totalMutasi + statistik.totalMengundurkanDiri;
  const persenLulus = total > 0 ? ((statistik.totalLulus / total) * 100).toFixed(0) : 0;
  const persenMutasi = total > 0 ? ((statistik.totalMutasi / total) * 100).toFixed(0) : 0;
  const persenDO = total > 0 ? ((statistik.totalMengundurkanDiri / total) * 100).toFixed(0) : 0;

  // Donut chart data
  const donutSeries = [statistik.totalLulus, statistik.totalMutasi, statistik.totalMengundurkanDiri];

  // Bar chart data (mock data for 3 years)
  const barSeries = [
    {
      name: 'Lulus',
      data: [410, 500, 470]
    },
    {
      name: 'Mutasi',
      data: [35, 40, 38]
    },
    {
      name: 'Mengundurkan Diri',
      data: [25, 30, 21]
    }
  ];

  return (
    <Box>
      {/* Statistik Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Total Lulus */}
        <Grid size={{ md: 4, xs: 12 }}>
          <MainCard>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h2">{statistik.totalLulus}</Typography>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Total Lulus
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.lighter', color: 'success.main', width: 48, height: 48 }}>
                  <School />
                </Avatar>
              </Stack>

              <Typography variant="body2" color="text.secondary">
                Mahasiswa menyelesaikan studi
              </Typography>
              <LinearProgress variant="determinate" value={70} color="success" sx={{ height: 4, borderRadius: 2 }} />
            </Stack>
          </MainCard>
        </Grid>

        {/* Total Mutasi */}
        <Grid size={{ md: 4, xs: 12 }}>
          <MainCard>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h2">{statistik.totalMutasi}</Typography>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Total Mutasi
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.lighter', color: 'warning.main', width: 48, height: 48 }}>
                  <TransferWithinAStation />
                </Avatar>
              </Stack>

              <Typography variant="body2" color="text.secondary">
                Perpindahan program studi
              </Typography>
              <LinearProgress variant="determinate" value={25} color="warning" sx={{ height: 4, borderRadius: 2 }} />
            </Stack>
          </MainCard>
        </Grid>

        {/* Mengundurkan Diri */}
        <Grid size={{ md: 4, xs: 12 }}>
          <MainCard>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h2">{statistik.totalMengundurkanDiri}</Typography>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Mengundurkan Diri
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'error.lighter', color: 'error.main', width: 48, height: 48 }}>
                  <PersonRemove />
                </Avatar>
              </Stack>

              <Typography variant="body2" color="text.secondary">
                Drop out atau berhenti studi
              </Typography>
              <LinearProgress variant="determinate" value={5} color="error" sx={{ height: 4, borderRadius: 2 }} />
            </Stack>
          </MainCard>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Distribusi Status Mahasiswa - Donut Chart */}
        <Grid size={{ lg: 4, xs: 12 }}>
          <MainCard>
            <Typography variant="h4" sx={{ mb: 3 }}>
              Distribusi Status Mahasiswa
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 2 }}>
              <ReactApexChart options={donutOptions} series={donutSeries} type="donut" height={280} />
            </Box>

            {/* Legend */}
            <Stack spacing={2} sx={{ mt: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'success.main' }} />
                  <Typography variant="body2">Lulus</Typography>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  {persenLulus}%
                </Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'warning.main' }} />
                  <Typography variant="body2">Mutasi</Typography>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  {persenMutasi}%
                </Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'error.main' }} />
                  <Typography variant="body2">Mengundurkan Diri</Typography>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  {persenDO}%
                </Typography>
              </Stack>
            </Stack>
          </MainCard>
        </Grid>

        {/* Perbandingan Kelulusan & DO (3 Tahun Terakhir) */}
        <Grid size={{ lg: 8, xs: 12 }}>
          <MainCard>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h4">Perbandingan Kelulusan & DO (3 Tahun Terakhir)</Typography>
              <Chip label="S1 Informatika" color="primary" variant="outlined" size="small" />
            </Stack>

            {/* Legend */}
            <Stack direction="row" spacing={3} justifyContent="flex-end" sx={{ mb: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ width: 16, height: 12, bgcolor: 'success.main', borderRadius: 0.5 }} />
                <Typography variant="caption">Lulus</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ width: 16, height: 12, bgcolor: 'warning.main', borderRadius: 0.5 }} />
                <Typography variant="caption">Mutasi</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ width: 16, height: 12, bgcolor: 'error.main', borderRadius: 0.5 }} />
                <Typography variant="caption">Mengundurkan Diri</Typography>
              </Stack>
            </Stack>

            {/* ApexCharts Bar Chart */}
            <Box sx={{ mt: 2 }}>
              <ReactApexChart options={barOptions} series={barSeries} type="bar" height={300} />
            </Box>
          </MainCard>
        </Grid>
      </Grid>

      {/* Tabel Detail Mahasiswa */}
      <MainCard sx={{ overflow: 'hidden' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="h4">Detail Mahasiswa</Typography>
            <Tabs value={filters.status} onChange={handleStatusChange} sx={{ minHeight: 36 }}>
              <Tab label="Semua" value="Semua" sx={{ minHeight: 36, py: 0.5 }} />
              <Tab label="Lulus" value="Lulus" sx={{ minHeight: 36, py: 0.5 }} />
              <Tab label="Mutasi" value="Mutasi" sx={{ minHeight: 36, py: 0.5 }} />
              <Tab label="DO" value="Mengundurkan Diri" sx={{ minHeight: 36, py: 0.5 }} />
            </Tabs>
          </Stack>
          <TextField
            size="small"
            placeholder="Cari Nama / NIM..."
            value={filters.search}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              )
            }}
            sx={{ minWidth: 250 }}
          />
        </Stack>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>NIM</TableCell>
                <TableCell>Nama Mahasiswa</TableCell>
                <TableCell>Program Studi</TableCell>
                <TableCell>Tanggal Keluar</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Aksi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mahasiswa.map((mhs) => {
                const initials = mhs.nama
                  .split(' ')
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join('');

                const colors = ['primary', 'secondary', 'error', 'warning', 'info', 'success'];
                const colorIndex = mhs.nim.charCodeAt(0) % colors.length;
                const avatarColor = colors[colorIndex] as 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';

                return (
                  <TableRow key={mhs.nim} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{mhs.nim}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: `${avatarColor}.lighter`,
                            color: `${avatarColor}.main`,
                            width: 32,
                            height: 32,
                            fontSize: '0.75rem'
                          }}
                        >
                          {initials}
                        </Avatar>
                        <Typography variant="body2" fontWeight={500}>
                          {mhs.nama}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{mhs.programStudi}</TableCell>
                    <TableCell>{mhs.tanggalKeluar}</TableCell>
                    <TableCell>
                      {mhs.status === 'Lulus' && <Chip label="Lulus" color="success" size="small" />}
                      {mhs.status === 'Mutasi' && <Chip label="Mutasi" color="warning" size="small" />}
                      {mhs.status === 'Mengundurkan Diri' && <Chip label="Mengundurkan Diri" color="error" size="small" />}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small">
                        <MoreVert fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}
        >
          <Typography variant="body2" color="text.secondary">
            Menampilkan {startIndex}-{endIndex} dari {totalData} data
          </Typography>
          <Pagination count={totalPages} page={filters.page} onChange={handlePageChange} color="primary" shape="rounded" />
        </Stack>
      </MainCard>
    </Box>
  );
}
