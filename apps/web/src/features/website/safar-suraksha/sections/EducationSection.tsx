import { useQuery } from "@tanstack/react-query";
import { Play, Video, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Section text (eyebrow / title / description) and the category tabs stay in this JSON.
// The videos themselves now come from the database.
const educationData = {
  eyebrow: {
    hinglish: "LEARN / EDUCATION",
    hi: "जानें / समझें",
    en: "LEARN / EDUCATION",
  },
  title: {
    hinglish: "Janiye Safar Suraksha ke baare mein",
    hi: "जानिए सफर सुरक्षा के बारे में",
    en: "Learn About Safar Suraksha",
  },
  description: {
    hinglish: "Chhoti chhoti videos mein, aapke bade sawaalon ke simple jawab.",
    hi: "छोटी-छोटी वीडियो में, आपके बड़े सवालों के आसान जवाब।",
    en: "Simple answers to your important questions through short videos.",
  },
  categories: [
    {
      id: "all",
      label: {
        hinglish: "All Episodes",
        hi: "सभी एपिसोड",
        en: "All Episodes",
      },
    },
  ],
};
import { useEducationCategories } from "@/shared/hooks/useEducationCategories";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import {
  getEducationVideos,
  type EducationVideo,
} from "@/shared/api/educationService";
type GetText = (value: {
  hinglish?: string;
  hi?: string;
  en?: string;
}) => string;

export function EducationSection() {
  const { getText } = useSafarSurakshaText();
  const sectionRef = useRef<HTMLElement>(null);

  // Tab names (edited by the admin on /admin/categories). The "All Episodes" tab stays in the JSON.
  const { categories: editableCategories } = useEducationCategories();
  const allTab = educationData.categories.find(
    (category) => category.id === "all",
  );
  const categoryTabs = [...(allTab ? [allTab] : []), ...editableCategories];

  const {
    data: videos = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["education-videos"],
    queryFn: getEducationVideos,
  });

  const [isVisible, setIsVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedVideo, setSelectedVideo] = useState<EducationVideo | null>(
    null,
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -60px 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!selectedVideo) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedVideo(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selectedVideo]);

  const visibleVideos =
    activeCategory === "all"
      ? videos
      : videos.filter((video) => video.category === activeCategory);

  return (
    <>
      <section
        ref={sectionRef}
        id="wahano-safar-suraksha-education"
        className="scroll-mt-16 overflow-hidden bg-section py-8 sm:scroll-mt-24 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0"
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-brand-600 lg:text-xs lg:tracking-[0.18em]">
              <Video className="h-4 w-4" />
              {getText(educationData.eyebrow)}
            </div>

            <h2 className="mt-2.5 max-w-3xl text-[1.7rem] font-black leading-[1.12] tracking-[-0.035em] text-ink sm:mt-4 sm:text-4xl lg:text-[2.75rem]">
              {getText(educationData.title)}
            </h2>

            <p className="mt-4 hidden max-w-2xl text-base leading-7 text-copy-600 lg:block">
              {getText(educationData.description)}
            </p>
          </div>

          <div
            className={`mt-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-7 ${
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }`}
            aria-label="Video categories"
          >
            {categoryTabs.map((category) => {
              const active = category.id === activeCategory;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-sm font-bold transition-all duration-300 sm:px-4 sm:py-2.5 lg:text-xs ${
                    active
                      ? "border-brand-600 bg-brand-600 text-paper shadow-sm"
                      : "border-copy-200 bg-paper text-copy-600 hover:border-brand-200 hover:text-brand-700"
                  }`}
                >
                  {getText(category.label)}
                </button>
              );
            })}
          </div>

          {isPending ? (
            <div
              className="mt-4 flex flex-col gap-2.5 sm:mt-8 md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-4"
              aria-busy="true"
            >
              {[0, 1, 2, 3].map((placeholder) => (
                <div
                  key={placeholder}
                  className="h-28 animate-pulse rounded-2xl border border-copy-200 bg-paper md:h-64"
                />
              ))}
            </div>
          ) : isError ? (
            <p className="mt-8 text-sm text-copy-500">
              Videos are unavailable right now. Please try again later.
            </p>
          ) : visibleVideos.length === 0 ? (
            <p className="mt-8 text-sm text-copy-500">
              No videos available yet.
            </p>
          ) : (
            <div className="mt-4 flex flex-col gap-2.5 sm:mt-8 md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-4">
              {visibleVideos.map((video, index) => (
                <VideoCard
                  key={video._id}
                  video={video}
                  index={index}
                  isVisible={isVisible}
                  getText={getText}
                  onPlay={() => setSelectedVideo(video)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedVideo && (
        <VideoModal
          video={selectedVideo}
          getText={getText}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </>
  );
}

function VideoCard({
  video,
  index,
  isVisible,
  getText,
  onPlay,
}: {
  video: EducationVideo;
  index: number;
  isVisible: boolean;
  getText: GetText;
  onPlay: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPlay}
      className={`group flex w-full items-stretch overflow-hidden rounded-2xl border border-copy-200 bg-paper text-left shadow-sm transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none md:block lg:hover:-translate-y-1 lg:hover:border-brand-200 lg:hover:shadow-lg ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
      style={{
        transitionDelay: `${180 + index * 100}ms`,
      }}
    >
      <div className="relative aspect-video w-[39%] shrink-0 overflow-hidden bg-copy-200 md:w-full">
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 lg:group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-ink/15 transition-colors duration-300 lg:group-hover:bg-ink/30" />

        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-paper bg-ink/45 text-paper shadow-lg backdrop-blur-sm md:h-11 md:w-11">
          <Play className="ml-0.5 h-4 w-4 fill-current md:h-5 md:w-5" />
        </div>

        <div className="absolute bottom-1 right-1 rounded-md bg-ink/80 px-1.5 py-0.5 text-[11px] font-bold text-paper md:bottom-2 md:right-2 md:px-2 md:py-1 md:text-[9px]">
          {video.duration}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center p-3 md:min-h-[112px] md:p-5">
        <h3 className="line-clamp-3 text-base font-black leading-5 tracking-[-0.015em] text-ink md:line-clamp-2 md:leading-6">
          {getText(video.title)}
        </h3>

        <p className="mt-2 hidden line-clamp-2 text-xs leading-5 text-copy-600 lg:block">
          {getText(video.description)}
        </p>

        <p className="mt-3 hidden text-[10px] font-semibold text-copy-400 lg:block">
          {getText(video.meta)}
        </p>
      </div>
    </button>
  );
}

function VideoModal({
  video,
  getText,
  onClose,
}: {
  video: EducationVideo;
  getText: GetText;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const embedUrl = getYouTubeEmbedUrl(video.youtubeUrl);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    return () => previouslyFocused?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-ink/90 sm:px-4 sm:py-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={getText(video.title)}
    >
      <div
        className="relative flex h-[100svh] w-full flex-col justify-center overflow-hidden bg-ink shadow-2xl sm:h-auto sm:max-w-5xl sm:rounded-[24px]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute right-3 top-[max(12px,env(safe-area-inset-top))] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-paper/20 bg-ink/80 text-paper shadow-lg backdrop-blur-md sm:top-3"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative aspect-video w-full bg-overlay">
          <iframe
            src={embedUrl}
            title={getText(video.title)}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        <div className="max-h-[35svh] overflow-y-auto bg-paper px-5 py-4 sm:max-h-none sm:px-6">
          <h3 className="pr-10 text-lg font-black text-ink">
            {getText(video.title)}
          </h3>

          <p className="mt-1 hidden text-sm leading-5 text-copy-600 lg:block">
            {getText(video.description)}
          </p>

          <p className="mt-2 hidden text-[10px] font-semibold text-copy-400 lg:block">
            {getText(video.meta)}
          </p>
        </div>
      </div>
    </div>
  );
}

function getYouTubeEmbedUrl(url: string) {
  let videoId = "";

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname.includes("youtu.be")) {
      videoId = parsedUrl.pathname.replace("/", "");
    } else {
      videoId = parsedUrl.searchParams.get("v") ?? "";

      if (!videoId && parsedUrl.pathname.includes("/embed/")) {
        videoId = parsedUrl.pathname.split("/embed/")[1]?.split("/")[0] ?? "";
      }
    }
  } catch {
    return url;
  }

  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
}
