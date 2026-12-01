import {
  ArrowRight,
  BookOpen,
  Clock,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as courseApi from '../../api/course.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CourseCover } from '../../components/common/CourseCover';
import { EmptyState } from '../../components/common/EmptyState';
import { Reveal } from '../../components/common/Reveal';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDuration, getInitials } from '../../utils/formatters';

const POPULAR_KEYWORDS = ['MERN', 'Gemini AI', 'React', 'Tailwind', 'Node.js', 'JWT'];

const LEVEL_BADGE_MAP = {
  beginner: 'emerald',
  intermediate: 'sky',
  advanced: 'purple',
};

export default function CourseCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [level, setLevel] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  const searchInputRef = useRef(null);
  const debouncedSearch = useDebounce(search, 300);

  // Sync category if navigated here with ?category=...
  useEffect(() => {
    const urlCat = searchParams.get('category') || '';
    setCategory((prev) => (prev !== urlCat ? urlCat : prev));
  }, [searchParams]);

  // Focus search input when pressing '/' outside interactive inputs
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  const handleCategorySelect = (nextCat) => {
    setCategory(nextCat);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCat) {
      nextParams.set('category', nextCat);
    } else {
      nextParams.delete('category');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const hasFilters = Boolean(search || category || level);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setLevel('');
    setSort('newest');
    if (searchParams.has('category')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('category');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const showSpotlight = !hasFilters && page === 1 && courses.length > 0;
  const spotlightCourse = showSpotlight ? courses[0] : null;
  const displayCourses = showSpotlight ? courses.slice(1) : courses;

  return (
    <div className="space-y-6">
      {/* Soft Gradient Discovery Banner */}
      <Reveal className="relative overflow-hidden rounded-2xl border border-brand-200/70 bg-gradient-to-br from-white via-brand-50/55 to-sky-50/75 p-6 sm:p-7 shadow-card">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #94a3b8 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-brand-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-sky-400/15 blur-3xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/80 bg-white/90 px-3 py-1 text-[11px] font-semibold text-brand-700 shadow-xs backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              Explore Curriculum
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Course Catalog
              </h1>
              {!loading && (
                <Badge color="brand" dot className="tabular-nums">
                  {meta.total} course{meta.total === 1 ? '' : 's'}
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Discover published courses across full-stack engineering, AI, and design — each paired with a lesson-grounded Gemini AI Tutor.
            </p>
          </div>

          {hasFilters && (
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </Button>
          )}
        </div>
      </Reveal>

      {/* Sticky Glass Search, Keywords, View Switcher & Category Pills */}
      <Card
        padding={false}
        reveal={false}
        className="sticky top-16 z-20 bg-white/90 backdrop-blur-md shadow-card p-4 sm:p-5 space-y-3.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, topics, or tags..."
              className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd
                title="Press / to focus search"
                className="hidden sm:inline-flex items-center justify-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              >
                /
              </kbd>
            )}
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
            className="lg:col-span-2 rounded-lg border border-slate-200/90 px-3 py-2 text-sm text-slate-700 bg-white transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="title">Sort: Title A–Z</option>
          </select>

          {/* Grid / List View Switcher */}
          <div className="lg:col-span-2 flex justify-end">
            <div
              className="inline-flex rounded-lg border border-slate-200/90 bg-slate-100/80 p-1 w-full lg:w-auto justify-center"
              role="group"
              aria-label="Course layout view"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                className={`flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Popular Keyword Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400 mr-1">
            Popular:
          </span>
          {POPULAR_KEYWORDS.map((kw) => {
            const active = search.trim().toLowerCase() === kw.toLowerCase();
            return (
              <button
                key={kw}
                type="button"
                onClick={() => setSearch(active ? '' : kw)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-all ${
                  active
                    ? 'border-brand-300 bg-brand-50 text-brand-700 shadow-xs'
                    : 'border-slate-200/80 bg-white text-slate-600 hover:border-brand-200 hover:bg-brand-50/40 hover:text-brand-700'
                }`}
              >
                {kw}
              </button>
            );
          })}
        </div>

        {/* Clickable Category Filter Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleCategorySelect('')}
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
                  onClick={() => handleCategorySelect(active ? '' : cat)}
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

      {/* Removable Active Filter Pills */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 px-1 animate-fade-in">
          <span className="text-xs font-semibold text-slate-500">
            Active filters:
          </span>
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 transition-colors"
            >
              <span>Search: &ldquo;{search}&rdquo;</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {category && (
            <button
              type="button"
              onClick={() => handleCategorySelect('')}
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
            >
              <span>Category: {category}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {level && (
            <button
              type="button"
              onClick={() => setLevel('')}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 capitalize hover:bg-sky-100 transition-colors"
            >
              <span>Level: {level}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-2 ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Course Grid / Spotlight / List with Skeleton Loader */}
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
          {/* Featured Horizontal Spotlight Card */}
          {spotlightCourse && (
            <Link
              to={`/courses/${spotlightCourse._id}`}
              className="group block"
            >
              <Card
                padding={false}
                hover
                revealDelay={0}
                className="overflow-hidden border-brand-200/80 transition-all duration-200 hover:border-brand-300/90"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <CourseCover
                    thumbnailUrl={spotlightCourse.thumbnail?.url}
                    title={spotlightCourse.title}
                    category={spotlightCourse.category}
                    level={spotlightCourse.level}
                    durationText={formatDuration(
                      spotlightCourse.estimatedDurationMinutes
                    )}
                    className="lg:col-span-5 h-56 lg:h-full min-h-[240px]"
                    iconSize="w-14 h-14"
                  />

                  <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <Badge color="amber" className="font-bold">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          Most Popular
                        </Badge>
                        <Badge color="brand">{spotlightCourse.category}</Badge>
                        {spotlightCourse.level && (
                          <Badge
                            color={
                              LEVEL_BADGE_MAP[spotlightCourse.level] || 'slate'
                            }
                            className="capitalize"
                          >
                            {spotlightCourse.level}
                          </Badge>
                        )}
                      </div>

                      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
                        {spotlightCourse.title}
                      </h2>
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {spotlightCourse.description}
                      </p>

                      {spotlightCourse.tags?.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {spotlightCourse.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                            >
                              <Tag className="w-2.5 h-2.5 text-slate-400" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                            {getInitials(spotlightCourse.instructorId?.name)}
                          </span>
                          <span className="font-semibold text-slate-700">
                            {spotlightCourse.instructorId?.name || 'Instructor'}
                          </span>
                        </div>
                        <span className="flex items-center gap-1 tabular-nums">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {spotlightCourse.enrollmentCount} students
                        </span>
                        <span className="flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {spotlightCourse.lessonCount} lessons
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs group-hover:bg-brand-700 transition-colors">
                        <span>View Syllabus</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          )}

          {/* Remaining Courses: 3-Column Grid View OR Dedicated Horizontal List View */}
          {displayCourses.length > 0 &&
            (viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayCourses.map((course, idx) => {
                  const levelColor = LEVEL_BADGE_MAP[course.level] || 'slate';
                  return (
                    <Link
                      key={course._id}
                      to={`/courses/${course._id}`}
                      className="group block"
                    >
                      <Card
                        padding={false}
                        hover
                        revealDelay={Math.min(idx, 8) * 75}
                        className="h-full overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300/80"
                      >
                        <CourseCover
                          thumbnailUrl={course.thumbnail?.url}
                          title={course.title}
                          category={course.category}
                          level={course.level}
                          durationText={formatDuration(
                            course.estimatedDurationMinutes
                          )}
                          className="h-44"
                        />
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                              <Badge color="brand">{course.category}</Badge>
                              {course.level && (
                                <Badge color={levelColor} className="capitalize">
                                  {course.level}
                                </Badge>
                              )}
                            </div>
                            <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.75rem] group-hover:text-brand-600 transition-colors">
                              {course.title}
                            </h3>
                            <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                              {course.description}
                            </p>
                            {course.tags?.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {course.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="inline-flex items-center rounded-md bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200/70"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                                  {getInitials(course.instructorId?.name)}
                                </span>
                                <span className="text-xs font-medium text-slate-700 truncate">
                                  {course.instructorId?.name || 'Instructor'}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 group-hover:text-brand-600 transition-colors shrink-0">
                                <span>Explore</span>
                                <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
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
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {displayCourses.map((course, idx) => {
                  const levelColor = LEVEL_BADGE_MAP[course.level] || 'slate';
                  return (
                    <Link
                      key={course._id}
                      to={`/courses/${course._id}`}
                      className="group block"
                    >
                      <Card
                        padding={false}
                        hover
                        revealDelay={Math.min(idx, 8) * 75}
                        className="overflow-hidden flex flex-col md:flex-row transition-all duration-200 hover:border-brand-300/80"
                      >
                        <CourseCover
                          thumbnailUrl={course.thumbnail?.url}
                          title={course.title}
                          category={course.category}
                          level={course.level}
                          durationText={formatDuration(
                            course.estimatedDurationMinutes
                          )}
                          className="h-44 md:h-auto md:w-64 lg:w-72 shrink-0"
                        />

                        <div className="flex-1 p-5 flex flex-col justify-between gap-3 min-w-0">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <Badge color="brand">{course.category}</Badge>
                              {course.level && (
                                <Badge color={levelColor} className="capitalize">
                                  {course.level}
                                </Badge>
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                              {course.title}
                            </h3>
                            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                              {course.description}
                            </p>

                            {course.tags?.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {course.tags.slice(0, 4).map((tag) => (
                                  <span
                                    key={tag}
                                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                                  >
                                    <Tag className="w-2.5 h-2.5 text-slate-400" />
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                              {getInitials(course.instructorId?.name)}
                            </span>
                            <span className="text-xs font-medium text-slate-700 truncate">
                              {course.instructorId?.name || 'Instructor'}
                            </span>
                          </div>
                        </div>

                        <div className="md:w-52 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 bg-slate-50/60 p-5 flex flex-row md:flex-col items-center md:items-stretch justify-between gap-3">
                          <div className="flex flex-wrap md:flex-col gap-x-4 gap-y-2 text-xs text-slate-600">
                            <span className="flex items-center gap-1.5 tabular-nums">
                              <Users className="w-3.5 h-3.5 text-slate-400" />
                              {course.enrollmentCount} students
                            </span>
                            <span className="flex items-center gap-1.5 tabular-nums">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {course.lessonCount} lessons ·{' '}
                              {formatDuration(course.estimatedDurationMinutes)}
                            </span>
                          </div>

                          <span className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-600 shadow-xs group-hover:bg-brand-600 group-hover:border-brand-600 group-hover:text-white transition-all shrink-0">
                            <span>View Syllabus</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            ))}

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
