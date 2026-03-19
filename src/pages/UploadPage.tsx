import { useState, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { Upload as UploadIcon, Loader2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { addRealLines, addProjectLines } from '@/lib/data-store';
import type { PortabilityLine, ProjectLine, SpreadsheetMeta } from '@/lib/types';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';

function normalizeDate(raw: unknown): string {
  if (!raw) return '';
  if (typeof raw === 'number') {
    try {
      const d = XLSX.SSF.parse_date_code(raw);
      return `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`;
    } catch { return ''; }
  }
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const parts = s.split(/[\/\-]/);
  if (parts.length === 3) {
    let [a, b, c] = parts;
    if (a.length === 4) return `${a}-${b.padStart(2,'0')}-${c.padStart(2,'0')}`;
    if (c.length === 2) {
      const yr = parseInt(c, 10);
      c = yr <= 29 ? `20${c.padStart(2,'0')}` : `19${c.padStart(2,'0')}`;
    }
    return `${c}-${b.padStart(2,'0')}-${a.padStart(2,'0')}`;
  }
  return '';
}

function parseWorkbook(ab: ArrayBuffer, fileName: string): XLSX.WorkBook {
  if (fileName.endsWith('.csv')) {
    // Tenta decodificar como UTF-8 primeiro
    let text = new TextDecoder('utf-8').decode(ab);
    
    // Se contiver o caractere de substituição , provavelmente é ISO-8859-1 (comum em Excel BR)
    if (text.includes('')) {
      text = new TextDecoder('iso-8859-1').decode(ab);
    }

    const firstLine = text.split('\n')[0] || '';
    // Trata o ponto e vírgula como delimitador (padrão brasileiro do Excel)
    if (firstLine.includes(';') && !firstLine.includes(',')) {
      const converted = text.split('\n').map(l => l.replace(/;/g, ',')).join('\n');
      return XLSX.read(converted, { type: 'string' });
    }
    return XLSX.read(text, { type: 'string' });
  }
  return XLSX.read(ab);
}

interface PendingProjectFile {
  file: File;
  ab: ArrayBuffer;
}

export default function UploadPage() {
  const [loading, setLoading] = useState(false);
  const [environment, setEnvironment] = useState<'real' | 'project'>('real');
  const [pendingProject, setPendingProject] = useState<PendingProjectFile | null>(null);
  const [projectionDate, setProjectionDate] = useState('');

  const processRealFile = useCallback(async (file: File) => {
    const ab = await file.arrayBuffer();
    const wb = parseWorkbook(ab, file.name);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);

    const lines: PortabilityLine[] = rows.map(row => {
      const r: Record<string, unknown> = {};
      Object.keys(row).forEach(k => { r[k.trim()] = row[k]; });
      return {
        numero: String(r['Número'] || r['Numero'] || r['numero'] || '').trim(),
        localidade: String(r['Localidade'] || r['localidade'] || '').trim(),
        uf: String(r['UF'] || r['uf'] || '').trim(),
        cnl: String(r['CNL'] || r['cnl'] || '').trim(),
        estado: String(r['Estado'] || r['estado'] || '').trim(),
        operadoraAnterior: String(r['Operadora Anterior'] || r['operadora_anterior'] || r['Operadora'] || '').trim(),
        dataPortabilidade: normalizeDate(r['Data da Portabilidade'] || r['data_portabilidade'] || r['Data'] || ''),
      };
    }).filter(l => l.numero);

    const meta: SpreadsheetMeta = {
      id: crypto.randomUUID(),
      name: file.name,
      importDate: new Date().toISOString(),
      lineCount: lines.length,
    };
    await addRealLines(lines, meta);
    toast.success(`${lines.length} linhas importadas de "${file.name}"`);
  }, []);

  const processProjectFile = useCallback(async (file: File, ab: ArrayBuffer, dateISO: string) => {
    const wb = parseWorkbook(ab, file.name);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);

    const lines: ProjectLine[] = rows.map(row => {
      const r: Record<string, unknown> = {};
      Object.keys(row).forEach(k => { r[k.trim()] = row[k]; });
      return {
        numero: String(r['Número'] || r['Numero'] || r['numero'] || '').trim(),
        localidade: String(r['Localidade'] || r['localidade'] || '').trim(),
        uf: String(r['UF'] || r['uf'] || '').trim(),
        cnl: String(r['CNL'] || r['cnl'] || '').trim(),
        estado: String(r['Estado'] || r['estado'] || '').trim(),
        operadoraAtual: String(r['Operadora Atual'] || r['operadora_atual'] || r['Operadora'] || '').trim(),
        dataProjecao: dateISO,
      };
    }).filter(l => l.numero);

    const meta: SpreadsheetMeta = {
      id: crypto.randomUUID(),
      name: file.name,
      importDate: new Date().toISOString(),
      lineCount: lines.length,
    };
    await addProjectLines(lines, meta);
    toast.success(`${lines.length} linhas de projeção importadas de "${file.name}"`);
  }, []);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    if (environment === 'project') {
      try {
        const file = files[0];
        const ab = await file.arrayBuffer();
        setPendingProject({ file, ab });
        setProjectionDate('');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Erro ao ler o arquivo.';
        toast.error(msg);
      }
      return;
    }

    setLoading(true);
    try {
      for (const file of Array.from(files)) {
        await processRealFile(file);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao processar arquivo.';
      toast.error(msg);
    }
    setLoading(false);
  }, [environment, processRealFile]);

  const handleConfirmProjectDate = useCallback(async () => {
    if (!pendingProject || !projectionDate) {
      toast.error('Informe a data de projeção.');
      return;
    }
    setLoading(true);
    try {
      await processProjectFile(pendingProject.file, pendingProject.ab, projectionDate);
      setPendingProject(null);
      setProjectionDate('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : `Erro ao processar "${pendingProject.file.name}".`;
      toast.error(msg);
    }
    setLoading(false);
  }, [pendingProject, projectionDate, processProjectFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Upload de Planilhas</h1>

        <div className="flex gap-3">
          <Button
            variant={environment === 'real' ? 'default' : 'outline'}
            onClick={() => setEnvironment('real')}
            className={environment === 'real' ? 'gradient-primary text-primary-foreground' : 'border-primary/30 text-primary'}
          >
            Ambiente Real
          </Button>
          <Button
            variant={environment === 'project' ? 'default' : 'outline'}
            onClick={() => setEnvironment('project')}
            className={environment === 'project' ? 'gradient-primary text-primary-foreground' : 'border-primary/30 text-primary'}
          >
            Ambiente em Projeto
          </Button>
        </div>

        {pendingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <div className="card-dark p-8 rounded-xl w-full max-w-md space-y-5 border border-primary/30">
              <div className="flex items-center gap-3">
                <Calendar className="h-6 w-6 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Data de Projeção</h2>
              </div>
              <p className="text-sm text-muted-foreground">
                Arquivo: <span className="text-foreground font-medium">{pendingProject.file.name}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Informe a data prevista para esta migração. Todas as linhas desta planilha serão agrupadas neste mês/ano.
              </p>
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Data de projeção</label>
                <Input
                  type="date"
                  value={projectionDate}
                  onChange={e => setProjectionDate(e.target.value)}
                  className="bg-secondary border-border"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setPendingProject(null)} className="border-border">
                  Cancelar
                </Button>
                <Button
                  onClick={handleConfirmProjectDate}
                  disabled={!projectionDate || loading}
                  className="gradient-primary text-primary-foreground"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Importar'}
                </Button>
              </div>
            </div>
          </div>
        )}

        <div
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          className="card-dark p-12 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors cursor-pointer"
          onClick={() => document.getElementById('file-input')?.click()}
        >
          {loading && !pendingProject ? (
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
          ) : (
            <>
              <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center">
                <UploadIcon className="h-8 w-8 text-primary-foreground" />
              </div>
              <div className="text-center">
                <p className="text-foreground font-medium">Arraste planilhas aqui ou clique para selecionar</p>
                <p className="text-sm text-muted-foreground mt-1">Formatos aceitos: .xlsx, .csv</p>
                {environment === 'project' && (
                  <p className="text-xs text-primary mt-1">A data de projeção será solicitada após selecionar o arquivo</p>
                )}
              </div>
            </>
          )}
          <input
            id="file-input"
            type="file"
            accept=".xlsx,.csv,.xls"
            multiple={environment === 'real'}
            className="hidden"
            onChange={e => handleFiles(e.target.files)}
          />
        </div>

        <div className="card-dark p-6">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Formato esperado — {environment === 'real' ? 'Ambiente Real' : 'Ambiente em Projeto'}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-2 text-primary font-medium">Número</th>
                  <th className="text-left px-4 py-2 text-primary font-medium">Localidade</th>
                  <th className="text-left px-4 py-2 text-primary font-medium">UF</th>
                  <th className="text-left px-4 py-2 text-primary font-medium">CNL</th>
                  <th className="text-left px-4 py-2 text-primary font-medium">Estado</th>
                  {environment === 'real' ? (
                    <>
                      <th className="text-left px-4 py-2 text-primary font-medium">Operadora Anterior</th>
                      <th className="text-left px-4 py-2 text-primary font-medium">Data da Portabilidade</th>
                    </>
                  ) : (
                    <th className="text-left px-4 py-2 text-primary font-medium">Operadora Atual</th>
                  )}
                </tr>
              </thead>
              <tbody>
                <tr className="text-muted-foreground">
                  <td className="px-4 py-2">2125968543</td>
                  <td className="px-4 py-2">Rio De Janeiro</td>
                  <td className="px-4 py-2">RJ</td>
                  <td className="px-4 py-2">CNL - 21000</td>
                  <td className="px-4 py-2">Rio de Janeiro</td>
                  {environment === 'real' ? (
                    <>
                      <td className="px-4 py-2">ALGAR</td>
                      <td className="px-4 py-2">26/02/2026</td>
                    </>
                  ) : (
                    <td className="px-4 py-2">DATORA</td>
                  )}
                </tr>
              </tbody>
            </table>
          </div>
          {environment === 'project' && (
            <p className="text-xs text-muted-foreground mt-3">
              * A coluna "Data da Portabilidade" não é necessária — a data de projeção é informada no momento do upload.
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}