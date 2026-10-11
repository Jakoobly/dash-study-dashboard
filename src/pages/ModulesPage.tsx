import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  Search,
  X,
} from 'lucide-react';
import { useStudyAnalytics } from '../hooks/useStudyAnalytics';
import { gradingLabels, statusLabels, type ModuleStatus, type StudyModule } from '../types/study';
import { formatGrade, formatPercent, formatSemester } from '../utils/format';
import { getCategoryLabel } from '../utils/studyLabels';
import { Panel } from '../components/cards/Panel';
import { ProgressBar, StatCard } from '../components/cards/StatCard';
import { DonutChart } from '../components/charts/StudyCharts';
import { StatusBadge } from '../components/tables/StatusBadge';
import { StudyStructurePanel } from '../components/cards/StudyStructurePanel';

type SortKey = 'name' | 'semester' | 'ects' | 'grade';
export function ModulesPage({
  search,
  setSearch,
}: {
  search: string;
  setSearch: (search: string) => void;
}) {
  const study = useStudyAnalytics();
  const [semester, setSemester] = useState('all');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('');
  const selectedCategory = Object.hasOwn(study.config.ectsStructure, category) ? category : '';
  const [sort, setSort] = useState<{ key: SortKey; direction: 1 | -1 }>({
    key: 'semester',
    direction: 1,
  });
  const filtered = useMemo(
    () =>
      study.modules
        .filter(
          (module) =>
            `${module.name} ${module.code ?? ''}`
              .toLocaleLowerCase('de')
              .includes(search.trim().toLocaleLowerCase('de')) &&
            (semester === 'all' ||
              (semester === 'unassigned'
                ? module.semester === undefined
                : module.semester === Number(semester))) &&
            (status === 'all' || module.status === status) &&
            (selectedCategory === '' || module.category === selectedCategory),
        )
        .sort((a, b) => {
          const av = sort.key === 'grade' && a.grading !== 'graded' ? undefined : a[sort.key];
          const bv = sort.key === 'grade' && b.grading !== 'graded' ? undefined : b[sort.key];
          if (av === undefined) return bv === undefined ? 0 : 1;
          if (bv === undefined) return -1;
          return (
            (typeof av === 'string' && typeof bv === 'string'
              ? av.localeCompare(bv, 'de')
              : Number(av) - Number(bv)) * sort.direction
          );
        }),
    [study.modules, search, semester, status, selectedCategory, sort],
  );
  const sortBy = (key: SortKey) =>
    setSort((previous) => ({
      key,
      direction: previous.key === key && previous.direction === 1 ? -1 : 1,
    }));
  const sortHeader = (key: SortKey, label: string) => (
    <th aria-sort={sort.key === key ? (sort.direction === 1 ? 'ascending' : 'descending') : 'none'}>
      <button onClick={() => sortBy(key)}>
        {label}
        {sort.key === key ? (
          sort.direction === 1 ? (
            <ArrowUp size={12} />
          ) : (
            <ArrowDown size={12} />
          )
        ) : (
          <ArrowUpDown size={12} />
        )}
      </button>
    </th>
  );
  const count = (status: StudyModule['status']) =>
    study.statusStats.find((stat) => stat.status === status)?.count ?? 0;
  return (
    <div className="page-content">
      <div className="stats-grid">
        <StatCard label="Erfasste Leistungen" value={study.counts.total} icon={BookOpen}>
          <p className="stat-note">ECTS sind die Fortschrittsmetrik</p>
        </StatCard>
        <StatCard label="Abgeschlossen" value={count('passed')} icon={CheckCircle2} tone="green">
          <p className="stat-note">
            {formatPercent(study.counts.total ? (count('passed') / study.counts.total) * 100 : 0)}{' '}
            aller Leistungen
          </p>
        </StatCard>
        <StatCard label="Aktuell" value={count('current')} icon={CircleDashed} tone="blue">
          <p className="stat-note">
            {formatPercent(study.counts.total ? (count('current') / study.counts.total) * 100 : 0)}{' '}
            aller Leistungen
          </p>
        </StatCard>
        <StatCard label="Geplant" value={count('planned')} icon={CalendarDays}>
          <p className="stat-note">
            {formatPercent(study.counts.total ? (count('planned') / study.counts.total) * 100 : 0)}{' '}
            aller Leistungen
          </p>
        </StatCard>
      </div>
      <Panel
        title="Leistungsliste"
        description="Module, Praktikum und Abschlussleistungen. Passe die Ansicht mit den Filtern an."
        className="module-list-panel"
        action={
          <div className="table-filters">
            <label className="search-field">
              <Search size={17} />
              <input
                aria-label="Leistung suchen"
                placeholder="Leistung suchen …"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <select
              aria-label="Nach Semester filtern"
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
            >
              <option value="all">Alle Semester</option>
              {study.semesters.map((semester) => (
                <option key={semester.semester} value={semester.semester}>
                  {semester.semester}. Semester
                </option>
              ))}
              {study.unassignedModules.length > 0 && (
                <option value="unassigned">Nicht zugeordnet</option>
              )}
            </select>
            <select
              aria-label="Nach Status filtern"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">Alle Status</option>
              {(Object.keys(statusLabels) as ModuleStatus[]).map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
            <select
              aria-label="Nach Kategorie filtern"
              value={selectedCategory}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Alle Kategorien</option>
              {study.structure.categories.map((category) => (
                <option key={category.category} value={category.category}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        }
      >
        <div className="table-scroll module-table-scroll">
          <table className="module-table">
            <thead>
              <tr>
                {sortHeader('name', 'Leistung')}
                {sortHeader('semester', 'Semester')}
                {sortHeader('ects', 'ECTS')}
                <th>Kategorie</th>
                <th>Prüfungsform</th>
                {sortHeader('grade', 'Note')}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((module) => (
                <tr key={module.id}>
                  <td>{module.name}</td>
                  <td>{formatSemester(module.semester)}</td>
                  <td>{module.ects}</td>
                  <td className="muted">{getCategoryLabel(module.category)}</td>
                  <td className="muted">{module.examType ?? '–'}</td>
                  <td>
                    {module.grading === 'graded'
                      ? formatGrade(module.grade)
                      : gradingLabels[module.grading]}
                  </td>
                  <td>
                    <StatusBadge status={module.status} />
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={7} className="empty-state">
                    <Search size={24} />
                    <strong>Keine passenden Leistungen</strong>
                    <span>Versuche einen anderen Suchbegriff oder setze die Filter zurück.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span>
            {filtered.length} von {study.counts.total} Leistungen
          </span>
          {(search || semester !== 'all' || status !== 'all' || selectedCategory !== '') && (
            <button
              className="text-button"
              onClick={() => {
                setSearch('');
                setSemester('all');
                setStatus('all');
                setCategory('');
              }}
            >
              <X size={14} />
              Filter zurücksetzen
            </button>
          )}
          <span>Studiendaten unter Einstellungen importieren</span>
        </div>
      </Panel>
      <div className="two-column">
        <Panel
          title="Statusverteilung"
          description="Alle erfassten Leistungen nach ihrem aktuellen Status."
        >
          <DonutChart
            data={study.statusStats.map((stat) => ({
              name: stat.name,
              value: stat.count,
              color: stat.color,
            }))}
            value={study.counts.total}
            caption="Leistungen"
          />
        </Panel>
        <Panel
          title="ECTS nach Status"
          description={`Anteile am gesamten Studium mit ${study.config.totalEcts} ECTS.`}
        >
          <div className="ects-status-list">
            {study.ectsDistribution.parts.map((part) => (
              <div className="ects-status-row" key={part.status}>
                <span>{part.name}</span>
                <ProgressBar value={Math.min(100, part.roundedPercentage)} color={part.color} />
                <strong>
                  {part.ects} / {study.config.totalEcts}
                </strong>
                <small>{formatPercent(part.roundedPercentage)}</small>
              </div>
            ))}
          </div>
          <p className="footnote">
            Prozentwerte gerundet. „Noch nicht erfasst“ sind ECTS, für die du noch keine Leistung
            eingetragen hast.
          </p>
          {study.ectsDistribution.excessEcts > 0 && (
            <p className="footnote">
              Du hast {study.ectsDistribution.excessEcts} ECTS mehr als den vorgesehenen
              Studienumfang eingetragen.
            </p>
          )}
        </Panel>
      </div>
      <StudyStructurePanel study={study} />
    </div>
  );
}
