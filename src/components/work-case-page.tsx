"use client";

import { cubicBezier, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const assets = {
  heart: "/figma/Icons/heart.svg",
  hero: "/figma/Case_2/Section_1/vpbx-canvas.png",
  arrowForward: "/figma/Icons/arrow_forward.svg",
  oldCanvas: "/figma/Case_2/Section_2/old-canvas.png",
  addFlow: "/figma/Case_2/Section_2/flow.png?v=20260714c",
  table: "/figma/Case_2/Section_2/table.png",
  leftSidebar: "/figma/Case_2/Section_4/left_sidebar.png",
  rightSidebar: "/figma/Case_2/Section_4/right_sidebar.png",
  canvasMotion: "/figma/Case_2/Section_4/canvas.mp4",
  minimap: "/figma/Case_2/Section_4/minimap.png",
  publishMotion: "/figma/Case_2/Section_4/publish_motion.mp4"
};

const zoomImages = {
  hero: {
    alt: "VTB canvas",
    src: assets.hero,
    mediaType: "image",
    width: 2400,
    height: 1500,
    hasPanel: false
  },
  oldCanvas: {
    alt: "Текущая версия редактора сценариев",
    src: assets.oldCanvas,
    mediaType: "image",
    width: 2100,
    height: 1188,
    hasPanel: false
  },
  addFlow: {
    alt: "Флоу работы с элементами",
    src: assets.addFlow,
    mediaType: "image",
    width: 2700,
    height: 1749,
    hasPanel: true
  },
  table: {
    alt: "Таблица анализа конкурентов",
    src: assets.table,
    mediaType: "image",
    width: 2400,
    height: 1371,
    hasPanel: false
  },
  leftSidebar: {
    alt: "Навигация по сценариям и быстрые действия",
    src: assets.leftSidebar,
    mediaType: "image",
    width: 2400,
    height: 1200,
    hasPanel: false
  },
  rightSidebar: {
    alt: "Библиотека элементов и настройки правой панели",
    src: assets.rightSidebar,
    mediaType: "image",
    width: 2400,
    height: 1800,
    hasPanel: false
  },
  canvasMotion: {
    alt: "Пользователь добавляет и настраивает блок, оставаясь в контексте",
    src: assets.canvasMotion,
    mediaType: "video",
    hasPanel: false
  },
  minimap: {
    alt: "Minimap и навигация по большой схеме",
    src: assets.minimap,
    mediaType: "image",
    width: 2400,
    height: 1539,
    hasPanel: false
  },
  publishMotion: {
    alt: "После публикации изменений статус обновляется, а кнопка становится неактивной",
    src: assets.publishMotion,
    mediaType: "video",
    hasPanel: false
  }
} as const;

function ZoomIcon({ floating = true }: { floating?: boolean }) {
  return (
    <span className={`${floating ? "pointer-events-none absolute bottom-space-3 right-space-3" : ""} flex h-10 w-10 items-center justify-center rounded-full bg-elevated-hover text-primary`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m16.5 16.5 4 4" />
      </svg>
    </span>
  );
}

function ZoomImageShade({ rounded = true }: { rounded?: boolean }) {
  return (
    <span
      className={`pointer-events-none absolute inset-0 bg-primary/0 transition-colors duration-200 group-hover:bg-primary/20 ${
        rounded ? "rounded-[8px]" : ""
      }`}
    />
  );
}

export function WorkCasePage() {
  const [hideTopbar, setHideTopbar] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [openImage, setOpenImage] = useState<keyof typeof zoomImages | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const activeZoomImage = openImage ? zoomImages[openImage] : null;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.35 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.6, ease: cubicBezier(0.16, 1, 0.3, 1) }
    }
  };

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastY;

        if (currentY <= 80) {
          setHideTopbar(false);
        } else if (delta > 6) {
          setHideTopbar(true);
        } else if (delta < -6) {
          setHideTopbar(false);
        }

        lastY = currentY;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-section-anchor]")
    );
    if (sections.length === 0) {
      return;
    }
    const updateFromScroll = () => {
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop || window.scrollY;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const documentHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
      const isAtPageEnd = scrollTop + viewportHeight >= documentHeight - 2;
      const activationY = Math.min(220, viewportHeight * 0.35);
      let current = sections[0]?.dataset.sectionAnchor || "overview";
      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        if ((rect.top <= activationY && rect.bottom > 0) || (isAtPageEnd && index === sections.length - 1)) {
          current = section.dataset.sectionAnchor || current;
        }
      });
      setActiveSection(current);
    };
    updateFromScroll();
    const timeouts = [0, 120, 300, 600, 1000].map((delay) =>
      window.setTimeout(updateFromScroll, delay)
    );
    const raf = requestAnimationFrame(updateFromScroll);
    const fontsReady = document.fonts?.ready;
    fontsReady?.then(() => updateFromScroll());
    window.addEventListener("pageshow", updateFromScroll);
    window.addEventListener("resize", updateFromScroll);
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(raf);
      window.removeEventListener("pageshow", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      window.removeEventListener("scroll", updateFromScroll);
    };
  }, []);

  useEffect(() => {
    if (!activeZoomImage) {
      return;
    }
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenImage(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeZoomImage]);

  useEffect(() => {
    setZoomScale(1);
  }, [openImage]);

  const handleZoomOpen = (
    image: keyof typeof zoomImages,
    desktopEnabled = true
  ) => {
    if (!desktopEnabled && window.matchMedia("(min-width: 640px)").matches) {
      return;
    }
    setOpenImage(image);
  };

  const handleSectionNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    event.preventDefault();
    setActiveSection(id);
    const target = document.getElementById(id);
    if (!target) {
      return;
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <main className="overflow-x-hidden bg-primary text-primary">
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={hideTopbar ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 22, mass: 0.7 }}
        className="fixed top-0 z-10 h-[74px] w-full bg-primary/60 backdrop-blur-[4px] [backdrop-filter:blur(4px)] [-webkit-backdrop-filter:blur(4px)]"
      >
        <div className="flex h-full w-full items-center justify-between px-space-4 py-space-3 sm:px-space-8">
          <motion.div
            whileHover={canHover ? { scale: 1.05 } : undefined}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Link href="/" className="font-oldenburg flex items-center gap-space-1 text-body-18">
              <span>nastya</span>
              <span>with</span>
              <img alt="" src={assets.heart} className="h-6 w-6" />
            </Link>
          </motion.div>
          <div className="flex items-center gap-space-2">
            <motion.a
              whileHover={canHover ? { backgroundColor: "var(--color-bg-elevated-hover)", scale: 1.05 } : undefined}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="inline-flex items-center justify-center rounded-full bg-elevated px-space-4 py-space-2 text-body-16 text-primary"
              href="https://drive.google.com/file/d/1jXFLR65AUPIRSsSU4JpdDGOdRiS_aMF4/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
            >
              CV
            </motion.a>
            <motion.a
              whileHover={canHover ? { backgroundColor: "var(--color-bg-elevated-hover)", scale: 1.05 } : undefined}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="inline-flex items-center justify-center rounded-full bg-elevated px-space-4 py-space-2 text-body-16 text-primary"
              href="https://t.me/him9li9"
              target="_blank"
              rel="noopener noreferrer"
            >
              Telegram
            </motion.a>
          </div>
        </div>
      </motion.header>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-[832px] flex-col gap-[140px] px-space-4 pb-[40px] pt-[140px]"
      >
        <motion.section
          id="overview"
          data-section-anchor="overview"
          variants={item}
          className="scroll-mt-space-16 flex flex-col gap-space-8"
        >
          <div className="flex flex-col gap-space-4 text-primary">
            <div className="flex flex-col gap-space-1">
              <h1 className="text-h1">Конструктор бизнес-процессов</h1>
              <p className="text-body-16 text-secondary">
                Enterprise · B2B · Low-code
              </p>
            </div>
            <p className="text-body-18">Визуальный конструктор, который позволяет бизнес-командам самостоятельно создавать, настраивать и изменять процессы без участия разработки. Кейс основан на реальном проекте KOMPaaS; VTB — контекст концептуальной адаптации.</p>
          </div>

          <a
            href="#results"
            onClick={(event) => handleSectionNavClick(event, "results")}
            className="group flex w-full items-center gap-space-3 rounded-xl border border-border-elevated px-space-4 py-space-3 hover:bg-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-space-4"
          >
            <span className="shrink-0 text-[28px] font-semibold leading-none tabular-nums sm:text-[32px]">
              2,5×
            </span>
            <span className="min-w-0 flex-1 text-body-16 text-secondary">
              Меньше ошибок в исходном продукте за 3 месяца
            </span>
            <span aria-hidden="true" className="shrink-0 text-body-18 text-secondary group-hover:text-primary">↓</span>
          </a>

          <div className="case-visual-spacing relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2">
            <button
              type="button"
              className="group relative block w-full cursor-zoom-in"
              onClick={() => setOpenImage("hero")}
              aria-label="Увеличить схему VTB canvas"
            >
              <Image
                alt="VTB canvas"
                src={assets.hero}
                width={800}
                height={500}
                sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                className="h-auto w-full rounded-[8px] object-contain"
                priority
                quality={100}
              />
              <span className="sm:hidden">
                <ZoomImageShade />
              </span>
              <span className="sm:hidden">
                <ZoomIcon />
              </span>
            </button>
          </div>
        </motion.section>

        <motion.section
          variants={item}
          className="-mt-[108px] scroll-mt-space-16 case-section-stack"
        >
          <div className="case-h3-stack case-h3-offset">
            <h3 className="text-h3">Моя роль</h3>
            <p className="text-body-18">Исследовала пользовательские сценарии, проектировала редактор, проверяла решения и готовила спецификации для разработки.</p>
          </div>

          <div className="case-h3-stack case-h3-offset">
            <h3 className="text-h3">Проблема</h3>
            <p className="text-body-18">Изменения сценариев требовали участия разработчиков и занимали часы или дни. Это замедляло операционные изменения и повышало риск ошибок.</p>
          </div>

          <div className="case-h3-stack case-h3-offset">
            <h3 className="text-h3">Задача</h3>
            <p className="text-body-18">Дать бизнес-командам возможность самостоятельно создавать, редактировать и публиковать процессы.</p>
          </div>
        </motion.section>

        <motion.section
          id="discovery"
          data-section-anchor="discovery"
          variants={item}
          className="scroll-mt-space-16 case-section-stack"
        >
          <div className="case-h2-stack">
            <h2 className="text-h2">Исследование</h2>
            <p className="text-body-18">Изучила рабочие сценарии, обращения в поддержку и workflow-конструкторы. Обсудила ограничения с поддержкой и разработкой.</p>
          </div>

          <div className="case-h3-stack case-h3-offset">
            <h3 className="text-h3">Анализ текущей версии</h3>

          </div>

          <div className="case-figure-stack case-visual-spacing relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2 items-center">
            <div className="mx-auto w-full max-w-[800px]">
              <button
                type="button"
                className="group relative block w-full cursor-zoom-in"
                onClick={() => setOpenImage("oldCanvas")}
                aria-label="Увеличить текущую версию редактора сценариев"
              >
                <Image
                  alt="Текущая версия редактора сценариев"
                  src={assets.oldCanvas}
                  width={800}
                  height={453}
                  sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                  className="h-auto w-full rounded-[8px] object-contain"
                  loading="lazy"
                  quality={100}
                />
                <span className="sm:hidden">
                  <ZoomImageShade />
                </span>
                <span className="absolute bottom-space-3 right-space-3 sm:hidden">
                  <ZoomIcon floating={false} />
                </span>
              </button>
            </div>
            <p className="w-full text-center text-caption-14 text-secondary">
              Текущий редактор: 1.&nbsp;сценарии&nbsp; 2.&nbsp;настройка&nbsp; 3.&nbsp;элементы&nbsp; 4.&nbsp;канвас
            </p>
          </div>

          <div className="case-point-stack">
            <p className="text-body-18-semibold">1.&nbsp;Сложная навигация</p>
            <p className="text-body-18">Без поиска, группировки и статусов сложно найти процесс и понять, безопасно ли его менять.</p>

          </div>

          <div className="case-point-stack">
            <p className="text-body-18-semibold">2.&nbsp;Потеря контекста</p>
            <p className="text-body-18">Создание, настройка и добавление блоков разнесены по экранам.</p>

          </div>

          <div className="case-visual-spacing relative left-1/2 flex w-screen max-w-[1000px] -translate-x-1/2 flex-col items-center bg-secondary px-space-4 py-space-8 sm:w-[calc(100vw-32px)] sm:rounded-[12px] sm:px-space-6">
            <div className="mx-auto w-full max-w-[800px]">
              <button
                type="button"
                className="group relative block w-full cursor-zoom-in"
                onClick={() => setOpenImage("addFlow")}
                aria-label="Увеличить флоу работы с элементами"
              >
                <Image
                  alt="Флоу работы с элементами"
                  src={assets.addFlow}
                  width={2700}
                  height={1749}
                  sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                  className="h-auto w-full object-contain"
                  loading="lazy"
                  quality={100}
                />
                <ZoomImageShade rounded={false} />
              </button>
            </div>
            <button
              type="button"
              className="group absolute bottom-space-6 right-space-6 cursor-zoom-in"
              onClick={() => setOpenImage("addFlow")}
              aria-label="Увеличить флоу работы с элементами"
            >
              <ZoomIcon floating={false} />
            </button>
          </div>

          <div className="case-point-stack">
            <p className="text-body-18-semibold">3.&nbsp;Неочевидная библиотека</p>
            <p className="text-body-18">Без группировки и понятных названий пользователи выбирали блоки методом проб и ошибок.</p>

          </div>

          <div className="case-point-stack">
            <p className="text-body-18-semibold">4.&nbsp;Сложные схемы</p>
            <p className="text-body-18">Пересечения связей и наложение веток затрудняли чтение и редактирование больших процессов.</p>

          </div>

          <p className="text-body-18">Правки сразу затрагивали рабочие сценарии — пользователи избегали самостоятельных изменений.</p>

          <div className="case-h3-stack case-h3-offset">
            <h3 className="text-h3">Анализ конкурентов</h3>
            <p className="text-body-18">Сравнила подходы к навигации, визуализации сложной логики, редактированию и публикации.</p>
          </div>

          <div className="case-visual-spacing relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2">
            <button
              type="button"
              className="group relative block w-full cursor-zoom-in sm:cursor-default"
              onClick={() => handleZoomOpen("table", false)}
              aria-label="Увеличить таблицу анализа конкурентов"
            >
              <Image
                alt="Таблица анализа конкурентов"
                src={assets.table}
                width={800}
                height={457}
                sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                className="h-auto w-full rounded-[8px] object-contain"
                loading="lazy"
                quality={100}
              />
              <span className="sm:hidden">
                <ZoomImageShade />
              </span>
              <span className="sm:hidden">
                <ZoomIcon />
              </span>
            </button>
          </div>


        </motion.section>

        <motion.section
          id="design"
          data-section-anchor="design"
          variants={item}
          className="scroll-mt-space-16 case-section-stack"
        >
          <div className="case-h2-stack">
            <h2 className="text-h2">Пользовательский сценарий</h2>
          </div>

          <div className="case-content-stack">
            <div className="case-h3-stack case-h3-offset">
              <h3 className="text-h3">Было</h3>
              <p className="text-body-18">
                Создаёт сценарий →{" "}
                <span className="line-through">Переходит в раздел «Настройки»</span> →{" "}
                <span className="line-through">Создаёт элемент</span> → Настраивает →{" "}
                <span className="line-through">Возвращается на сценарий</span> → Добавляет
                элемент на схему
              </p>
              <p className="text-body-18-italic">6 этапов, переключение между экранами.</p>
            </div>

            <div className="case-h3-stack case-h3-offset">
              <h3 className="text-h3">Стало</h3>
              <div>
                <p className="text-body-18">
                  Создаёт сценарий → Добавляет и настраивает элементы на схеме → Публикует изменения
                </p>
              </div>
              <p className="text-body-18-italic">3 этапа в едином рабочем пространстве.</p>
            </div>


          </div>
        </motion.section>

        <motion.section
          id="solution"
          data-section-anchor="solution"
          variants={item}
          className="scroll-mt-space-16 case-section-stack"
        >
          <div className="case-h2-stack">
            <h2 className="text-h2">Ключевые решения</h2>
            <p className="text-body-18">Проверяла, могут ли пользователи самостоятельно разобраться в логике процесса, изменить его и опубликовать.</p>
          </div>

          <div className="case-figure-stack case-visual-spacing relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2 items-center">
            <div className="mx-auto w-full max-w-[800px]">
              <button
                type="button"
                className="group relative block w-full cursor-zoom-in"
                onClick={() => setOpenImage("hero")}
                aria-label="Увеличить схему единого рабочего пространства"
              >
                <Image
                  alt="VTB solution overview"
                  src={assets.hero}
                  width={800}
                  height={500}
                  sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                  className="h-auto w-full rounded-[8px] object-contain"
                  loading="lazy"
                  quality={100}
                />
                <span className="sm:hidden">
                  <ZoomImageShade />
                </span>
                <span className="sm:hidden">
                  <ZoomIcon />
                </span>
              </button>
            </div>
            <p className="text-center text-caption-14 text-secondary">
              Сценарии, canvas, элементы и публикация — в&nbsp;едином рабочем пространстве
            </p>
          </div>

          <div className="case-numbered-points">
          <div className="case-content-stack case-numbered-media-point">
            <div className="case-point-stack text-body-18">
              <p className="text-body-18-semibold">1.&nbsp;Управление процессами</p>
              <p>Добавила поиск, группировку, статусы и быстрые действия для навигации по процессам.</p>

            </div>

            <div className="relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2">
              <button
                type="button"
                className="group relative block w-full cursor-zoom-in sm:cursor-default"
                onClick={() => handleZoomOpen("leftSidebar", false)}
                aria-label="Увеличить навигацию по сценариям и быстрые действия"
              >
                <Image
                  alt="Навигация по сценариям и быстрые действия"
                  src={assets.leftSidebar}
                  width={800}
                  height={400}
                  sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                  className="h-auto w-full object-contain"
                  loading="lazy"
                  quality={100}
                />
                <span className="sm:hidden">
                  <ZoomImageShade rounded={false} />
                </span>
                <span className="sm:hidden">
                  <ZoomIcon />
                </span>
              </button>
            </div>
          </div>

          <div className="case-content-stack case-numbered-media-point">
            <div className="case-point-stack text-body-18">
              <p className="text-body-18-semibold">2.&nbsp;Библиотека элементов</p>
              <p>По результатам карточной сортировки сгруппировала блоки по назначению и добавила описания их поведения.</p>

            </div>

            <div className="relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2">
              <button
                type="button"
                className="group relative block w-full cursor-zoom-in sm:cursor-default"
                onClick={() => handleZoomOpen("rightSidebar", false)}
                aria-label="Увеличить библиотеку элементов и настройки правой панели"
              >
                <Image
                  alt="Библиотека элементов и настройки правой панели"
                  src={assets.rightSidebar}
                  width={800}
                  height={600}
                  sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                  className="h-auto w-full object-contain"
                  loading="lazy"
                  quality={100}
                />
                <span className="sm:hidden">
                  <ZoomImageShade rounded={false} />
                </span>
                <span className="sm:hidden">
                  <ZoomIcon />
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-space-6">
          <div className="case-content-stack case-numbered-media-point">
            <div className="case-point-stack text-body-18">
              <p className="text-body-18-semibold">3.&nbsp;Редактирование на канвасе</p>
              <p>Создание и настройка блоков происходят прямо на схеме. Для сложных настроек сохранила модальные окна.</p>


            </div>

            <div className="case-figure-stack relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2 items-center">
              <div className="mx-auto w-full max-w-[800px]">
                <button
                  type="button"
                  className="group relative block w-full cursor-zoom-in sm:cursor-default"
                  onClick={() => handleZoomOpen("canvasMotion", false)}
                  aria-label="Увеличить анимацию добавления и настройки блока"
                >
                  <video
                    src={assets.canvasMotion}
                    className="h-auto w-full rounded-[8px] object-contain"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="Пользователь добавляет и настраивает блок, оставаясь в контексте"
                  />
                  <span className="sm:hidden">
                    <ZoomImageShade />
                  </span>
                  <span className="sm:hidden">
                    <ZoomIcon />
                  </span>
                </button>
              </div>
              <p className="text-center text-caption-14 text-secondary">
                Пользователь добавляет и настраивает блок, оставаясь в контексте.
              </p>
            </div>
          </div>

          <div className="case-content-stack case-numbered-media-point">
            <div className="case-point-stack text-body-18">
              <p className="text-body-18-semibold">4.&nbsp;Управление сложной логикой</p>
              <p>Упростила вторичные ветки, добавила подсветку связей, minimap и навигацию по схеме.</p>

            </div>

            <div className="relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2">
              <button
                type="button"
                className="group relative block w-full cursor-zoom-in sm:cursor-default"
                onClick={() => handleZoomOpen("minimap", false)}
                aria-label="Увеличить minimap и навигацию по большой схеме"
              >
                <Image
                  alt="Minimap и навигация по большой схеме"
                  src={assets.minimap}
                  width={800}
                  height={513}
                  sizes="(max-width: 932px) calc(100vw - 32px), 800px"
                  className="h-auto w-full object-contain"
                  loading="lazy"
                  quality={100}
                />
                <span className="sm:hidden">
                  <ZoomImageShade rounded={false} />
                </span>
                <span className="sm:hidden">
                  <ZoomIcon />
                </span>
              </button>
            </div>
          </div>
          </div>

          <div className="case-content-stack case-numbered-media-point">
            <div className="case-point-stack text-body-18">
              <p className="text-body-18-semibold">5.&nbsp;Контролируемая публикация</p>
              <p>Разделила черновик и опубликованную версию: правки не затрагивают рабочий процесс до публикации.</p>

            </div>

            <div className="flex flex-col gap-space-6">
            <div className="case-figure-stack relative left-1/2 w-[calc(100vw-32px)] max-w-[800px] -translate-x-1/2 items-center">
              <button
                type="button"
                className="group relative block w-full cursor-zoom-in sm:cursor-default"
                onClick={() => handleZoomOpen("publishMotion", false)}
                aria-label="Увеличить анимацию публикации сценария"
              >
                <video
                  src={assets.publishMotion}
                  className="aspect-[2278/1068] w-full rounded-[8px] object-contain"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="После публикации изменений статус обновляется, а кнопка становится неактивной"
                />
                <span className="sm:hidden">
                  <ZoomImageShade />
                </span>
                <span className="sm:hidden">
                  <ZoomIcon />
                </span>
              </button>
              <p className="text-center text-caption-14 text-secondary">
                После публикации изменений статус обновляется, а кнопка становится неактивной.
              </p>
            </div>

            <p className="text-body-18">Историю версий и полноценное тестирование процессов вынесли в следующий этап.</p>
            </div>
          </div>
          </div>
        </motion.section>

        <motion.section
          id="results"
          data-section-anchor="results"
          variants={item}
          className="scroll-mt-space-16 case-h2-stack case-results-stack"
        >
          <h2 className="text-h2">Результаты исходного проекта</h2>
          <div className="case-content-stack">
            <div className="grid gap-space-6 text-body-16 sm:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-space-2 border-t border-border-elevated pt-space-3">
                <p className="text-body-18-semibold">2,5× меньше ошибок</p>
                <p>Снижение числа ошибок в продакшене за первые три месяца.</p>
              </div>
              <div className="flex min-w-0 flex-col gap-space-2 border-t border-border-elevated pt-space-3">
                <p className="text-body-18-semibold">6 → 3 этапа</p>
                <p>Создание сценария в едином рабочем пространстве (сравнение флоу до и после).</p>
              </div>
              <div className="flex min-w-0 flex-col gap-space-2 border-t border-border-elevated pt-space-3">
                <p className="text-body-18-semibold">Self-service</p>
                <p>Самостоятельное управление процессами без участия разработки.</p>
              </div>
            </div>

            <p className="text-body-18">После запуска развивала библиотеку элементов, масштабирование и версионность.</p>
          </div>
        </motion.section>

        <motion.nav
          variants={item}
          aria-label="Навигация между страницами"
          className="-mt-[108px] flex w-full items-start justify-between border-t border-border-elevated pt-space-4 text-body-18"
        >
          <Link href="/" className="group shrink-0">
            <span className="link-underline">
              ← На главную
            </span>
          </Link>
          <Link href="/app" className="group shrink-0">
            <span className="link-underline">
              Кейс MCN Softphone →
            </span>
          </Link>
        </motion.nav>
      </motion.div>

      <nav className="pointer-events-none fixed right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-space-3 xl:flex">
        {[
          { id: "overview", label: "О проекте" },
          { id: "discovery", label: "Исследование" },
          { id: "design", label: "Сценарий" },
          { id: "solution", label: "Ключевые решения" },
          { id: "results", label: "Результаты" },
        ].map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="group pointer-events-auto flex items-center justify-end gap-space-3 text-right"
            onClick={(event) => handleSectionNavClick(event, item.id)}
          >
            <span className="pointer-events-none max-w-[160px] rounded-full bg-elevated-hover px-space-3 py-space-1 text-caption-14 text-secondary opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              {item.label}
            </span>
            <span
              className={`h-[6px] w-[22px] rounded-full transition-colors duration-200 ${
                activeSection === item.id ? "bg-text-primary" : "bg-elevated-hover"
              }`}
            />
          </a>
        ))}
      </nav>

      {activeZoomImage ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary px-space-4 py-space-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeZoomImage.alt}
          onClick={() => setOpenImage(null)}
        >
          <button
            type="button"
            aria-label="Закрыть"
            className="absolute right-space-4 top-space-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-elevated text-primary transition-colors duration-200 hover:bg-elevated-hover"
            onClick={(event) => {
              event.stopPropagation();
              setOpenImage(null);
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div
            className="flex h-[90vh] w-[96vw] items-center justify-center overflow-auto"
            onClick={(event) => event.stopPropagation()}
          >
            {activeZoomImage.mediaType === "video" ? (
              <video
                src={activeZoomImage.src}
                className="max-h-[90vh] max-w-[96vw] object-contain"
                autoPlay
                muted
                loop
                playsInline
                controls
              />
            ) : (
              <Image
                alt={activeZoomImage.alt}
                src={activeZoomImage.src}
                width={activeZoomImage.width}
                height={activeZoomImage.height}
                className="max-h-[90vh] max-w-[96vw] object-contain"
                quality={100}
              />
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}
