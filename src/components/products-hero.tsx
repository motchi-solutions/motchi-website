"use client";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  LuCircleHelp,
  LuArrowLeft,
  LuArrowRight,
  LuMousePointerClick,
} from "react-icons/lu";
import { ButtonLink, Container, Eyebrow } from "./ui/primitives.tsx";
import { products } from "@/content/products";
import { productDoorIcons, productSketches } from "@/content/product-concepts";
import { ProductAlbum } from "./product-album.tsx";
import { productGateTiming, useProductGate } from "./use-product-gate.ts";
import styles from "./products-hero.module.css";
import hero from "./exploration-hero.module.css";

/* Product changes slide like a carousel: a frozen, inert copy of the current
   gate leaves while the new one arrives, so both are visible mid-transition.
   Uses the Web Animations API (MDN: Element.animate). */
function slideAway(node: HTMLElement, direction: number) {
  const distance = node.parentElement?.clientWidth ?? node.clientWidth;
  const outgoing = node.cloneNode(true) as HTMLElement;

  // Freeze each copied element where it is now, mid-animation included.
  const originals = node.querySelectorAll<HTMLElement>("*");
  const copies = outgoing.querySelectorAll<HTMLElement>("*");
  originals.forEach((original, position) => {
    const computed = getComputedStyle(original);
    copies[position].style.transform = computed.transform;
    copies[position].style.opacity = computed.opacity;
    copies[position].style.animation = "none";
    copies[position].style.transition = "none";
  });
  outgoing.style.setProperty(
    "--spotlight-color",
    getComputedStyle(node).getPropertyValue("--spotlight-color"),
  );

  // The copy is decoration only: no focus, no accessibility tree, no ids.
  outgoing.inert = true;
  outgoing.setAttribute("aria-hidden", "true");
  outgoing.querySelectorAll("[id]").forEach((item) => {
    item.removeAttribute("id");
  });
  node.parentElement?.append(outgoing);

  const timing = { duration: 950, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };
  const exit = outgoing.animate(
    [
      { transform: "translateX(0)" },
      { transform: `translateX(${-direction * distance}px)` },
    ],
    { ...timing, fill: "forwards" },
  );
  exit.onfinish = () => outgoing.remove();
  const arrival = node.animate(
    [
      { transform: `translateX(${direction * distance}px)` },
      { transform: "translateX(0)" },
    ],
    timing,
  );
  return { outgoing, exit, arrival };
}

/* A horizontal swipe on the gate or tabs moves between products. Vertical
   movement is left to page scrolling, and a swipe never counts as a click. */
function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  const horizontal = (dx: number, dy: number) =>
    Math.abs(dx) > Math.abs(dy) * 1.5;

  return {
    onPointerDownCapture(event: PointerEvent<HTMLDivElement>) {
      suppressClick.current = false;
      gesture.current = null;
      if (
        !event.isPrimary ||
        event.button !== 0 ||
        !(event.target instanceof Element)
      )
        return;
      if (
        !event.target.closest("[data-product-swipe]") ||
        event.target.closest(
          "[data-product-album], [data-gate-action=close], [data-product-navigation], a",
        )
      )
        return;
      gesture.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      };
    },
    onPointerMoveCapture(event: PointerEvent<HTMLDivElement>) {
      const start = gesture.current;
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      if (Math.abs(dx) > 12 && horizontal(dx, event.clientY - start.y))
        event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerUpCapture(event: PointerEvent<HTMLDivElement>) {
      const start = gesture.current;
      gesture.current = null;
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      if (Math.abs(dx) < 64 || !horizontal(dx, event.clientY - start.y)) return;
      suppressClick.current = true;
      onSwipe(dx < 0 ? 1 : -1);
    },
    onPointerCancel() {
      gesture.current = null;
    },
    onClickCapture(event: MouseEvent<HTMLDivElement>) {
      if (!suppressClick.current) return;
      suppressClick.current = false;
      // Keyboard "clicks" have detail 0 and are never swallowed.
      if (event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
  };
}

// The two closed gate doors: logo on the left, name and status on the right.
function GateDoors({ product }: { product: (typeof products)[number] }) {
  const DoorIcon = productDoorIcons[product.name] ?? LuCircleHelp;
  return (
    <>
      <span className={styles.gateLeft} aria-hidden="true">
        <span className={styles.doorContent}>
          {product.logo ? (
            <Image
              src={product.logo.src}
              alt=""
              width={product.logo.width}
              height={product.logo.height}
              sizes="(max-width: 767px) 120px, 160px"
              loading="eager"
              draggable={false}
              className={styles.doorLogo}
            />
          ) : (
            <DoorIcon className={styles.doorIcon} />
          )}
        </span>
        <span className={styles.gateHandle} />
      </span>
      <span className={styles.gateRight} aria-hidden="true">
        <span className={styles.doorContent}>
          <span className={styles.doorTitle}>{product.name}</span>
          <span className={styles.doorStatus}>{product.status}</span>
        </span>
        <span className={styles.gateHandle} />
      </span>
    </>
  );
}

export function ProductsHero() {
  const [selected, setSelected] = useState(0);
  const [opened, setOpened] = useState(false);
  const [albumVisible, setAlbumVisible] = useState(false);
  const [albumUsed, setAlbumUsed] = useState(false);
  const display = useRef<HTMLDivElement>(null);
  const carouselSlide = useRef<HTMLDivElement>(null);
  const albumReset = useRef<(() => void) | null>(null);
  const productExit = useRef<Animation | null>(null);
  const productTransition = useRef<Animation | null>(null);
  const outgoingGate = useRef<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const albumButton = useRef<HTMLButtonElement>(null);
  const selector = useRef<HTMLDivElement>(null);
  const previousOpen = useRef(false);
  const { gate, reset, moveGate, refreshHover } = useProductGate(selected);
  const product = products[selected];
  // The no-script fallback shows the generic "coming soon" entry, always last.
  const placeholder = products[products.length - 1];

  useEffect(() => {
    if (opened) {
      setAlbumVisible(true);
      return;
    }
    const timer = window.setTimeout(
      () => setAlbumVisible(false),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : productGateTiming.close,
    );
    return () => window.clearTimeout(timer);
  }, [opened]);

  useEffect(
    () => () => {
      productTransition.current?.cancel();
      productExit.current?.cancel();
      outgoingGate.current?.remove();
    },
    [],
  );

  useEffect(() => {
    if (opened) {
      const target =
        albumButton.current && !albumButton.current.disabled
          ? albumButton.current
          : back.current;
      target?.focus({ preventScroll: true });
    } else if (previousOpen.current)
      trigger.current?.focus({ preventScroll: true });
    previousOpen.current = opened;
  }, [opened]);

  const resetTilt = () => {
    display.current?.style.setProperty("--tilt-x", "0deg");
    display.current?.style.setProperty("--tilt-y", "0deg");
  };

  const choose = (index: number, direction = index > selected ? 1 : -1) => {
    if (index === selected) return;
    setAlbumUsed(false);
    albumReset.current?.();
    productTransition.current?.cancel();
    productExit.current?.cancel();
    outgoingGate.current?.remove();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const node = carouselSlide.current;
      if (!node) return;
      const { outgoing, exit, arrival } = slideAway(node, direction);
      outgoingGate.current = outgoing;
      productExit.current = exit;
      productTransition.current = arrival;
      arrival.onfinish = () => {
        if (productTransition.current === arrival) refreshHover.current();
      };
    }
    resetTilt();
    reset.current();
    previousOpen.current = false;
    setOpened(false);
    setAlbumVisible(false);
    setSelected(index);
  };

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.buttons) {
      resetTilt();
      return;
    }
    if (
      !product.logo ||
      event.pointerType !== "mouse" ||
      !window.matchMedia(
        "(hover: hover) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    const node = display.current;
    if (!node) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(
      -1,
      Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
    );
    const y = Math.max(
      -1,
      Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1),
    );
    node.style.setProperty("--tilt-x", `${-y * 3}deg`);
    node.style.setProperty("--tilt-y", `${x * 4}deg`);
  };

  const navigateProduct = (direction: number, from = selected) => {
    const next = (from + direction + products.length) % products.length;
    choose(next, direction);
    selector.current
      ?.querySelectorAll("button")
      [next]?.focus({ preventScroll: true });
  };

  const arrowNavigation = (
    event: KeyboardEvent<HTMLButtonElement>,
    from = selected,
  ) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home" || event.key === "End") {
      const next = event.key === "Home" ? 0 : products.length - 1;
      choose(next);
      selector.current
        ?.querySelectorAll("button")
        [next]?.focus({ preventScroll: true });
    } else navigateProduct(event.key === "ArrowRight" ? 1 : -1, from);
  };

  const swipe = useSwipe((direction) => navigateProduct(direction));

  return (
    <section className={`${hero.hero} border-b border-border`}>
      <Container>
        <div className={`${styles.layout} ${hero.frame}`}>
          <header className={`page-introduction ${hero.introduction}`}>
            <Eyebrow>Motchi Products</Eyebrow>
            <h1 className="text-h2 font-medium tracking-tight">
              Products we're building
            </h1>
            <p className="max-w-reading leading-relaxed text-muted">
              We're making room for ideas that could bring a little fun to
              everyday life or do something useful for our community. We'll
              share each one here as it takes shape.
            </p>
          </header>

          <div className={styles.showcase} {...swipe}>
            <div
              role="tablist"
              aria-label="Choose a product to explore"
              ref={selector}
              className={styles.selector}
              data-entry-reveal=""
              data-product-swipe=""
            >
              {products.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  id={`product-tab-${index}`}
                  tabIndex={selected === index ? 0 : -1}
                  aria-selected={selected === index}
                  aria-controls="product-spotlight"
                  onKeyDown={(event) => arrowNavigation(event, index)}
                  onClick={() => choose(index)}
                >
                  <span
                    className={`${styles.number} numeral`}
                    aria-hidden="true"
                  >
                    0{index + 1}
                  </span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
            <p className={styles.swipeHint}>
              Swipe left or right on the gate to explore another product.
            </p>
            <div
              id="product-spotlight"
              role="tabpanel"
              aria-labelledby={`product-tab-${selected}`}
              className={styles.spotlight}
            >
              <div className={styles.copy} data-entry-reveal="">
                <div
                  key={product.name}
                  className={styles.copyReveal}
                  data-active="true"
                >
                  <div className={styles.productHeading}>
                    <h2 className="text-h2 font-medium tracking-tight">
                      {product.name}
                    </h2>
                    <p className={styles.status}>
                      <span aria-hidden="true" />
                      {product.status}
                    </p>
                  </div>
                  <p className="mt-(--space-copy) max-w-lg leading-relaxed text-muted">
                    {product.description}
                  </p>
                </div>
              </div>
              <div
                className={styles.stage}
                data-entry-reveal=""
                data-has-logo={Boolean(product.logo)}
                data-open={opened}
                data-product-swipe=""
                onPointerMove={tilt}
                onPointerLeave={resetTilt}
                onPointerCancel={resetTilt}
              >
                <button
                  type="button"
                  className={`${styles.productArrow} ${styles.previousProduct}`}
                  data-product-navigation=""
                  aria-label="Previous product"
                  onKeyDown={arrowNavigation}
                  aria-controls="product-spotlight"
                  onClick={() =>
                    choose(
                      (selected - 1 + products.length) % products.length,
                      -1,
                    )
                  }
                >
                  <LuArrowLeft
                    className="interaction-arrow"
                    data-direction="left"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  className={`${styles.productArrow} ${styles.nextProduct}`}
                  data-product-navigation=""
                  aria-label="Next product"
                  onKeyDown={arrowNavigation}
                  aria-controls="product-spotlight"
                  onClick={() => choose((selected + 1) % products.length, 1)}
                >
                  <LuArrowRight
                    className="interaction-arrow"
                    data-direction="right"
                    aria-hidden="true"
                  />
                </button>
                <div ref={carouselSlide} className={styles.carouselSlide}>
                  <div className={styles.arch} aria-hidden="true" />
                  <div
                    ref={display}
                    id="product-album"
                    className={styles.display}
                    data-open={opened || albumVisible}
                    hidden={!opened && !albumVisible}
                    inert={!opened}
                    aria-hidden={!opened}
                  >
                    <ProductAlbum
                      resetRef={albumReset}
                      key={product.name}
                      name={product.name}
                      active={opened}
                      onBrowse={() => setAlbumUsed(true)}
                      buttonRef={albumButton}
                      onNavigate={navigateProduct}
                      onClose={() => {
                        moveGate.current(0);
                        setOpened(false);
                      }}
                    />
                  </div>
                  <div ref={gate} className={styles.gate} data-open={opened}>
                    <GateDoors product={product} />
                    <button
                      ref={trigger}
                      type="button"
                      hidden={opened}
                      data-gate-action="open"
                      className={styles.gateTrigger}
                      aria-expanded={opened}
                      aria-controls="product-album"
                      onKeyDown={arrowNavigation}
                      onClick={() => {
                        resetTilt();
                        moveGate.current(78);
                        setOpened(true);
                      }}
                    >
                      <span className={styles.gateHint}>
                        <LuMousePointerClick aria-hidden="true" />
                        <span>
                          See what's inside
                          <span className="sr-only"> {product.name}</span>
                        </span>
                      </span>
                    </button>
                    <button
                      ref={back}
                      type="button"
                      hidden={!opened}
                      data-gate-action="close"
                      className={styles.gateBack}
                      onKeyDown={(event) => {
                        arrowNavigation(event);
                        if (event.key === "Escape") {
                          event.preventDefault();
                          moveGate.current(0);
                          setOpened(false);
                        }
                      }}
                      onClick={() => {
                        resetTilt();
                        moveGate.current(0);
                        setOpened(false);
                      }}
                    >
                      <LuArrowLeft
                        className="interaction-arrow"
                        data-direction="left"
                        aria-hidden="true"
                      />
                      <span>Back to gate</span>
                    </button>
                  </div>
                  <div className={styles.platform} aria-hidden="true" />
                  <div className={styles.floor} aria-hidden="true" />
                </div>
                <p
                  id="product-browse-hint"
                  className={styles.previewHint}
                  hidden={
                    !opened ||
                    albumUsed ||
                    (productSketches[product.name]?.length ?? 0) < 2
                  }
                >
                  <LuMousePointerClick aria-hidden="true" />
                  <span className={styles.tapHint}>Tap or swipe to browse</span>
                  <span className={styles.clickHint}>
                    Click or drag to browse
                  </span>
                </p>
              </div>
              <div className={styles.productActions} data-entry-reveal="">
                <div key={product.name} className={styles.copyReveal}>
                  <div className={styles.actionRow}>
                    {product.status === "Available" && (
                      <ButtonLink
                        href={product.url}
                        target="_blank"
                        rel="noopener"
                      >
                        Open {product.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </ButtonLink>
                    )}
                    <ButtonLink
                      href={`/contact?topic=Products&product=${encodeURIComponent(product.name)}`}
                      secondary={product.status === "Available"}
                    >
                      {product.logo || product.status === "Available"
                        ? `Ask about ${product.name}`
                        : "Ask about our products"}
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <noscript>
          <div className={styles.fallback}>
            <h2 className="text-h3 font-semibold">{placeholder.name}</h2>
            <p className="mt-3 text-muted">{placeholder.description}</p>
            <p className="mt-2 text-sm text-muted">{placeholder.status}</p>
            <ButtonLink
              href="/contact?topic=Products"
              className="content-action"
            >
              Ask about our products
            </ButtonLink>
          </div>
        </noscript>
      </Container>
    </section>
  );
}
