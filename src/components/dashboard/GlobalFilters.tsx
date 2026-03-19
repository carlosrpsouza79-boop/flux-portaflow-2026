import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { FilterState } from '@/lib/types';

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  estados: string[];
  cnls: string[];
  operadoras: string[];
}

export default function GlobalFilters({ filters, onChange, estados, cnls, operadoras }: Props) {
  const update = (key: keyof FilterState, value: string) => {
    onChange({ ...filters, [key]: value === '__all__' ? '' : value });
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Select value={filters.estado || '__all__'} onValueChange={v => update('estado', v)}>
        <SelectTrigger className="w-40 bg-secondary border-border text-sm">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos os Estados</SelectItem>
          {estados.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
        </SelectContent>
      </Select>

      <Select value={filters.cnl || '__all__'} onValueChange={v => update('cnl', v)}>
        <SelectTrigger className="w-40 bg-secondary border-border text-sm">
          <SelectValue placeholder="CNL" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos os CNLs</SelectItem>
          {cnls.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
        </SelectContent>
      </Select>

      <Select value={filters.operadora || '__all__'} onValueChange={v => update('operadora', v)}>
        <SelectTrigger className="w-48 bg-secondary border-border text-sm">
          <SelectValue placeholder="Operadora" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas Operadoras</SelectItem>
          {operadoras.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>

      <input
        type="month"
        value={filters.periodoInicio}
        onChange={e => update('periodoInicio', e.target.value)}
        className="px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground"
        placeholder="Início"
      />
      <input
        type="month"
        value={filters.periodoFim}
        onChange={e => update('periodoFim', e.target.value)}
        className="px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground"
        placeholder="Fim"
      />
    </div>
  );
}
