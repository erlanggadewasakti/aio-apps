import { useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// icons
import { Copy, DocumentDownload, Math, Trash } from 'iconsax-react';

// project imports
import MainCard from 'components/MainCard';
import { downloadDocx, generateDocx } from 'lib/docxGenerator';

// Sample content for testing
const SAMPLE_CONTENT = `# Rumus Matematika

Berikut adalah contoh rumus kuadrat: $f(x) = x^2 + 2x + 1$

## Rumus Display

Integral dari fungsi kuadrat:

$$\\int_0^1 x^2 dx = \\frac{1}{3}$$

### Persamaan Linear
- Persamaan garis lurus: $y = mx + c$
- Persamaan linear dua variabel: $ax + by = c$

### Rumus Fisika

1. Hukum Newton kedua: $F = ma$
2. Energi kinetik: $E_k = \\frac{1}{2}mv^2$
3. Rumus Einstein: $E = mc^2$

## Contoh Rumus Kompleks

Rumus kuadratik untuk menyelesaikan persamaan $ax^2 + bx + c = 0$:

$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

### Teorema Pythagoras

Untuk segitiga siku-siku dengan sisi $a$, $b$, dan hipotenusa $c$:

$$a^2 + b^2 = c^2$$
`;

export default function ConverterPage() {
  const [content, setContent] = useState('');
  const [filename, setFilename] = useState('dokumen');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleConvert = async () => {
    if (!content.trim()) {
      setError('Silakan masukkan konten terlebih dahulu');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const blob = await generateDocx(content, filename);
      downloadDocx(blob, `${filename}.docx`);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error generating DOCX:', err);
      setError('Gagal membuat file DOCX. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = () => {
    setContent(SAMPLE_CONTENT);
    setError(null);
  };

  const handleClear = () => {
    setContent('');
    setError(null);
    setSuccess(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
  };

  // Count formulas in content
  const countFormulas = (text: string) => {
    const displayMatches = text.match(/\$\$[\s\S]*?\$\$/g) || [];
    const inlineMatches = text.match(/(?<!\$)\$(?!\$)[^\$\n]+?\$(?!\$)/g) || [];
    return displayMatches.length + inlineMatches.length;
  };

  const formulaCount = countFormulas(content);

  return (
    <Grid container spacing={3}>
      {/* Header */}
      <Grid size={12}>
        <MainCard>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" spacing={2}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Math size={28} color="white" variant="Bold" />
              </Box>
              <Box>
                <Typography variant="h4">LLM to DOCX Converter</Typography>
                <Typography variant="body2" color="text.secondary">
                  Konversi output AI/LLM dengan formula LaTeX ke file DOCX
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1}>
              <Chip
                label={`${formulaCount} formula terdeteksi`}
                color={formulaCount > 0 ? 'primary' : 'default'}
                size="small"
                icon={<Math size={16} variant="Bold" />}
              />
            </Stack>
          </Stack>
        </MainCard>
      </Grid>

      {/* Input Section */}
      <Grid size={{ xs: 12, md: 8 }}>
        <MainCard
          title="Input Konten"
          secondary={
            <Stack direction="row" spacing={1}>
              <Button size="small" variant="outlined" onClick={handleLoadSample} startIcon={<Math size={16} />}>
                Contoh
              </Button>
              <Button size="small" variant="outlined" onClick={handleCopy} startIcon={<Copy size={16} />} disabled={!content}>
                Copy
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={handleClear}
                startIcon={<Trash size={16} />}
                disabled={!content}
              >
                Hapus
              </Button>
            </Stack>
          }
        >
          <TextField
            multiline
            rows={18}
            fullWidth
            placeholder={`Paste output LLM/AI Anda di sini...

Contoh format yang didukung:
- Heading: # Judul
- Bold: **text**
- Italic: *text*
- Inline math: $f(x) = x^2$
- Display math: $$\\int_0^1 x dx$$
- Lists: - item atau 1. item
- Code: \`code\``}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            sx={{
              '& .MuiInputBase-root': {
                fontFamily: 'Consolas, Monaco, monospace',
                fontSize: '14px'
              }
            }}
          />
          {content.trim() && formulaCount === 0 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Tidak ada formula terdeteksi!</strong> Pastikan Anda menggunakan tombol <strong>Copy</strong> di Gemini, bukan
                select + Ctrl+C. Lihat panduan di samping kanan.
              </Typography>
            </Alert>
          )}
        </MainCard>
      </Grid>

      {/* Settings & Action Section */}
      <Grid size={{ xs: 12, md: 4 }}>
        <Stack spacing={3}>
          {/* Settings */}
          <MainCard title="Pengaturan">
            <Stack spacing={2}>
              <TextField
                label="Nama File"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                fullWidth
                helperText="Ekstensi .docx akan ditambahkan otomatis"
                slotProps={{
                  input: {
                    endAdornment: <Typography color="text.secondary">.docx</Typography>
                  }
                }}
              />
            </Stack>
          </MainCard>

          {/* Action */}
          <MainCard>
            <Stack spacing={2}>
              {error && (
                <Alert severity="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}
              {success && <Alert severity="success">File DOCX berhasil dibuat dan diunduh!</Alert>}
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleConvert}
                disabled={isLoading || !content.trim()}
                startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <DocumentDownload size={20} />}
                sx={{
                  py: 1.5,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)'
                  }
                }}
              >
                {isLoading ? 'Memproses...' : 'Download DOCX'}
              </Button>
            </Stack>
          </MainCard>

          {/* Copy Instructions */}
          <MainCard
            title="⚠️ Cara Mendapatkan Formula dari Gemini"
            sx={{
              border: '1px solid',
              borderColor: 'warning.main',
              bgcolor: 'warning.lighter'
            }}
          >
            <Stack spacing={1.5}>
              <Alert severity="error" sx={{ py: 0.5 }}>
                <Typography variant="caption">
                  <strong>Gemini Web tidak menyimpan formula saat copy!</strong>
                </Typography>
              </Alert>
              <Box>
                <Typography variant="subtitle2" gutterBottom color="error.main">
                  🔴 Solusi Workaround:
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div">
                  Ketik pesan ini ke Gemini:
                  <br />
                  <Box
                    component="code"
                    sx={{
                      display: 'block',
                      bgcolor: 'grey.100',
                      p: 1,
                      borderRadius: 1,
                      my: 1,
                      fontSize: '11px'
                    }}
                  >
                    "Tampilkan jawaban sebelumnya dalam format raw markdown dengan formula $..$ dan $$..$$"
                  </Box>
                  Lalu copy hasilnya yang sudah ada format $formula$.
                </Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  💡 Alternatif lain:
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div">
                  • Gunakan <strong>Gemini API</strong> (bukan web)
                  <br />• Gunakan <strong>ChatGPT</strong> (preserve LaTeX)
                  <br />• Ketik formula secara manual dengan $...$
                </Typography>
              </Box>
            </Stack>
          </MainCard>

          {/* Help */}
          <MainCard title="Format yang Didukung">
            <Stack spacing={1.5}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Markdown
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div">
                  • Heading (#, ##, ###)
                  <br />
                  • Bold (**text**)
                  <br />
                  • Italic (*text*)
                  <br />
                  • Lists (- item, 1. item)
                  <br />• Code (`code`)
                </Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Formula LaTeX
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div">
                  • Inline: $formula$
                  <br />• Display: $$formula$$
                </Typography>
              </Box>
            </Stack>
          </MainCard>
        </Stack>
      </Grid>
    </Grid>
  );
}
