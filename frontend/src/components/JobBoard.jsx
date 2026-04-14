import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Search,
  MapPin,
  Briefcase,
  ExternalLink,
  RefreshCw,
  Building2,
  Tag,
  Clock,
  TrendingUp,
  Wifi,
  ChevronLeft,
  ChevronRight,
  Home,
} from "lucide-react";

const API_BASE = process.env.REACT_APP_BACKEND_URL || "http://localhost:8001";

const SOURCE_COLORS = {
  Remotive: "bg-purple-100 text-purple-700",
  Arbeitnow: "bg-blue-100 text-blue-700",
  Jobicy: "bg-green-100 text-green-700",
};

const SOURCE_DOTS = {
  Remotive: "bg-purple-500",
  Arbeitnow: "bg-blue-500",
  Jobicy: "bg-green-500",
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000 / 60 / 60);
    if (diff < 1) return "Agora mesmo";
    if (diff < 24) return `${diff}h atrás`;
    const days = Math.floor(diff / 24);
    if (days === 1) return "Ontem";
    if (days < 30) return `${days} dias atrás`;
    return d.toLocaleDateString("pt-BR");
  } catch {
    return "";
  }
}

function JobCard({ job }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all duration-200 p-5 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start gap-3">
        {job.company_logo ? (
          <img
            src={job.company_logo}
            alt={job.company}
            className="w-12 h-12 rounded-xl object-contain border border-gray-100 bg-gray-50 p-1 flex-shrink-0"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <Building2 className="text-white" size={20} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2">
            {job.title}
          </h3>
          <p className="text-gray-500 text-xs mt-0.5 truncate">{job.company}</p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${SOURCE_COLORS[job.source] || "bg-gray-100 text-gray-600"}`}>
          {job.source}
        </span>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-2 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <MapPin size={11} />
          {job.location || "Remote"}
        </span>
        <span className="flex items-center gap-1">
          <Briefcase size={11} />
          {job.job_type || "Full-time"}
        </span>
        {job.salary && (
          <span className="flex items-center gap-1 text-green-600 font-medium">
            <TrendingUp size={11} />
            {job.salary}
          </span>
        )}
        <span className="flex items-center gap-1 ml-auto">
          <Clock size={11} />
          {formatDate(job.published_at)}
        </span>
      </div>

      {/* Category & Tags */}
      <div className="flex flex-wrap gap-1">
        {job.category && (
          <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
            {job.category}
          </span>
        )}
        {(job.tags || []).slice(0, 3).map((tag) => (
          <span key={tag} className="text-xs bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full flex items-center gap-0.5">
            <Tag size={9} />{tag}
          </span>
        ))}
      </div>

      {/* Description */}
      {job.description && (
        <div>
          <p className={`text-xs text-gray-600 leading-relaxed ${expanded ? "" : "line-clamp-3"}`}
            dangerouslySetInnerHTML={{ __html: job.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() }}
          />
          {job.description.length > 200 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-blue-500 hover:text-blue-700 mt-1"
            >
              {expanded ? "Ver menos" : "Ver mais"}
            </button>
          )}
        </div>
      )}

      {/* CTA */}
      <a
        href={job.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded-xl transition-colors"
      >
        Ver vaga <ExternalLink size={14} />
      </a>
    </div>
  );
}

function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronLeft size={16} />
      </button>
      <span className="text-sm text-gray-600">
        Página <strong>{page}</strong> de <strong>{pages}</strong>
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export default function JobBoard() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [source, setSource] = useState("all");
  const [jobType, setJobType] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [debouncedSearch, category, source, jobType]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (category !== "all") params.append("category", category);
      if (source !== "all") params.append("source", source);
      if (jobType !== "all") params.append("job_type", jobType);

      const { data } = await axios.get(`${API_BASE}/api/jobs?${params}`);
      setJobs(data.jobs || []);
      setPagination({ total: data.total, pages: data.pages });
    } catch (e) {
      setError("Erro ao carregar vagas. Verifique se o servidor está online.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, category, source, jobType]);

  const fetchMeta = useCallback(async () => {
    try {
      const [catRes, srcRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/api/jobs/categories`),
        axios.get(`${API_BASE}/api/jobs/sources`),
        axios.get(`${API_BASE}/api/jobs/stats`),
      ]);
      setCategories(catRes.data.categories || []);
      setSources(srcRes.data.sources || []);
      setStats(statsRes.data);
    } catch {
      // silently ignore meta errors
    }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);
  useEffect(() => { fetchMeta(); }, [fetchMeta]);

  const handleScrape = async () => {
    setScraping(true);
    try {
      await axios.post(`${API_BASE}/api/jobs/scrape`);
      await fetchJobs();
      await fetchMeta();
    } catch {
      setError("Erro ao executar scrape.");
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
              <Home size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg leading-none">Home Office Jobs</h1>
              <p className="text-xs text-gray-400">Vagas remotas atualizadas diariamente</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {stats && (
              <div className="hidden sm:flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Wifi size={12} className="text-green-500" />
                  {stats.total_jobs?.toLocaleString("pt-BR")} vagas
                </span>
                {stats.last_scraped_at && (
                  <span>Atualizado {formatDate(stats.last_scraped_at)}</span>
                )}
              </div>
            )}
            <button
              onClick={handleScrape}
              disabled={scraping}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium py-2 px-4 rounded-xl transition-colors"
            >
              <RefreshCw size={14} className={scraping ? "animate-spin" : ""} />
              {scraping ? "Buscando..." : "Atualizar"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Stats bar */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total de vagas", value: stats.total_jobs?.toLocaleString("pt-BR"), icon: Briefcase, color: "text-blue-600" },
              { label: "Remotive", value: stats.by_source?.Remotive?.toLocaleString("pt-BR"), icon: () => <span className={`w-2 h-2 rounded-full ${SOURCE_DOTS["Remotive"]}`} />, color: "text-purple-600" },
              { label: "Arbeitnow", value: stats.by_source?.Arbeitnow?.toLocaleString("pt-BR"), icon: () => <span className={`w-2 h-2 rounded-full ${SOURCE_DOTS["Arbeitnow"]}`} />, color: "text-blue-600" },
              { label: "Jobicy", value: stats.by_source?.Jobicy?.toLocaleString("pt-BR"), icon: () => <span className={`w-2 h-2 rounded-full ${SOURCE_DOTS["Jobicy"]}`} />, color: "text-green-600" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
                <div className={`${color} flex-shrink-0`}><Icon size={18} /></div>
                <div>
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="font-bold text-gray-900">{value ?? "—"}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Buscar por cargo ou empresa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-700"
            >
              <option value="all">Todas as categorias</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-700"
            >
              <option value="all">Todas as fontes</option>
              {sources.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-700"
            >
              <option value="all">Todos os tipos</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Freelance">Freelance</option>
            </select>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>
            {loading ? "Carregando..." : `${pagination.total.toLocaleString("pt-BR")} vagas encontradas`}
          </span>
          {(debouncedSearch || category !== "all" || source !== "all" || jobType !== "all") && (
            <button
              onClick={() => { setSearch(""); setCategory("all"); setSource("all"); setJobType("all"); }}
              className="text-blue-500 hover:text-blue-700 text-xs"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Job Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                <div className="flex gap-3 mb-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2" />
                    <div className="h-3 bg-gray-100 rounded w-2/3" />
                  </div>
                </div>
                <div className="h-3 bg-gray-100 rounded mb-2" />
                <div className="h-3 bg-gray-100 rounded w-4/5" />
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Briefcase size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Nenhuma vaga encontrada</p>
            <p className="text-gray-400 text-sm mt-1">Tente ajustar os filtros ou clique em Atualizar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => <JobCard key={job.id || job.external_id} job={job} />)}
          </div>
        )}

        <Pagination page={page} pages={pagination.pages} onPageChange={setPage} />

        {/* Footer */}
        <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-100">
          Vagas coletadas automaticamente de Remotive, Arbeitnow e Jobicy · Atualizado diariamente às 06h UTC
        </footer>
      </main>
    </div>
  );
}
