import { BookOpen, Clock, RotateCcw, Search, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as courseApi from '../../api/course.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CourseCover } from '../../components/common/CourseCover';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDuration, getInitials } from '../../utils/formatters';

export default function CourseCatalogPage() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, level, sort]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await courseApi.listCourses({
          search: debouncedSearch,
          category,
          level,
          sort,
          page,
          limit: 9,
        });
        if (!active) return;
        setCourses(res.data.courses || []);
        setCategories(res.data.categories || []);
        setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
      } catch {
        if (!active) return;
        setCourses([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, level, sort, page]);

  const hasFilters = Boolean(search || category || level);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setLevel('');
    setSort('newest');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Catalog"
        subtitle="Discover published courses across full-stack engineering, AI, and design."
        badge={
          !loading && (
            <Badge color="brand" className="tabular-nums">
              {meta.total} course{meta.total === 1 ? '' : 's'}
            </Badge>
          )
        }
        actions={
          hasFilters && (
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </Button>
          )
        }
      />

      {/* Search, Sort & One-Click Category Pills */}
      <Card padding={false} className="p-4 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="relative lg:col-span-6">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, topics, or tags..."
              className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
          </div>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="lg:col-span-3 rounded-lg border border-slate-200/90 px-3 py-2 text-sm text-slate-700 bg-white transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="lg:col-span-3 rounded-lg border border-slate-200/90 px-3 py-2 text-sm text-slate-700 bg-white transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>

        {/* Clickable Category Filter Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCategory('')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                category === ''
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => {
              const active = category.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(active ? '' : cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Course Grid with Skeleton Loader */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses match your filters"
          description="Try clearing your search query or adjusting the category and difficulty filters."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link key={course._id} to={`/courses/${course._id}`} className="group block">
                <Card
                  padding={false}
                  hover
                  className="h-full overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <CourseCover
                    thumbnailUrl={course.thumbnail?.url}
                    title={course.title}
                    category={course.category}
                    level={course.level}
                    durationText={formatDuration(course.estimatedDurationMinutes)}
                    className="h-44"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <Badge color="brand">{course.category}</Badge>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                          {getInitials(course.instructorId?.name)}
                        </span>
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {course.instructorId?.name || 'Instructor'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1 tabular-nums">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {course.enrollmentCount} students
                        </span>
                        <span className="flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {course.lessonCount} lessons
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-xs font-semibold text-slate-600 tabular-nums px-2">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
