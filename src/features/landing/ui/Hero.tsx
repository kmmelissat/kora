import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { textos } from "@/lib/textos";
import { anton } from "./fuente";
import { HeroAnimaciones } from "./HeroAnimaciones";

const t = textos.landing;
const h = t.hero;

const ANTON = "font-(family-name:--font-anton) uppercase";
const TARJETA = "@container relative overflow-hidden rounded-[1.75rem] shadow-[0_14px_30px_rgba(42,26,138,0.18)]";
// Anchos del código de barras, tal como en el diseño (px).
const CODIGO = [[0, 5], [11, 3], [20, 9], [35, 4], [45, 4], [55, 11], [72, 3], [81, 7], [94, 3], [103, 6], [115, 9], [130, 3], [139, 4], [149, 11], [166, 5], [177, 3], [186, 7], [199, 4], [209, 9], [224, 3], [233, 5], [244, 4]];

/**
 * El hero es un mosaico. En escritorio es un lienzo de 1392 × 850 que se escala entero para caber en la pantalla,
 * así queda igual al diseño; en el celular las mismas tarjetas se apilan. Por eso lo de adentro se mide en `cqw`
 * (porcentaje del ancho de su tarjeta).
 */
export function Hero({ conSesion }: { conSesion: boolean }) {
  const entrada = conSesion ? "/inicio" : "/login";
  const { poster, chat, pedido, producto, recibo, venta, compartir } = h;

  return (
    <HeroAnimaciones
      className={`${anton.variable} relative flex flex-col overflow-hidden grano-fondo bg-[#1e1458] pt-[5.5rem] text-tinta-12 lg:min-h-svh`}
      barra={
        <nav data-anim="nav" aria-label={t.menu} className="group/nav text-white data-[flota]:text-tinta-12 fixed inset-x-0 top-0 z-50 mx-auto flex h-[5.5rem] w-full max-w-[calc(var(--ancho)+3rem)] items-center justify-between gap-3 rounded-full border border-transparent px-4 transition-[top,height,width,max-width,padding,background-color,border-color,box-shadow] duration-600 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none data-[flota]:top-3 data-[flota]:h-16 data-[flota]:w-[calc(100%-1.5rem)] data-[flota]:max-w-[760px] data-[flota]:border-white data-[flota]:bg-white/80 data-[flota]:px-3 data-[flota]:pl-5 data-[flota]:shadow-[0_12px_30px_rgba(42,26,138,0.22)] data-[flota]:backdrop-blur-md lg:px-6 lg:data-[flota]:px-3 lg:data-[flota]:pl-6 data-[flota]:pr-[9.5px] lg:data-[flota]:pr-[4.25px]">
          <Link href="/" aria-label={textos.nombre} className="mr-auto flex md:mr-0 md:flex-1">
            <Logo claro className="group-data-[flota]/nav:hidden" />
            {/* La burbuja es siempre clara: sin la versión de modo oscuro del logo */}
            <Logo className="hidden! group-data-[flota]/nav:inline-flex! [&>img:nth-child(1)]:dark:block [&>img:nth-child(2)]:dark:hidden" />
          </Link>
          <div className="flex items-center gap-4 text-sm lg:gap-12 lg:text-base">
            <a href="#como" className="hover:underline max-md:hidden">{t.comoFunciona}</a>
            <Link href="/marketplace" className="hover:underline max-md:hidden">{t.enlaces[0].etiqueta}</Link>
            {!conSesion && <Link href="/login" className="hover:underline">{t.entrar}</Link>}
          </div>
          <div className="flex justify-end md:flex-1">
            <Link href={entrada} className="rounded-full bg-[#c8f169] px-4 py-2.5 text-sm font-bold text-tinta-12 group-data-[flota]/nav:bg-tinta-12 group-data-[flota]/nav:text-white transition-transform hover:-translate-y-0.5 lg:px-6 lg:py-3.5 lg:text-base">
              {conSesion ? t.irAlPanel : t.empezar}
            </Link>
          </div>
        </nav>
      }
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div data-anim="luz" className="absolute -left-60 -top-60 size-[46rem] bg-[radial-gradient(closest-side,rgba(124,92,255,0.7),transparent)]" />
        <div data-anim="luz" className="absolute -bottom-60 -right-60 size-[46rem] bg-[radial-gradient(closest-side,rgba(47,208,192,0.35),transparent)]" />
      </div>

      <div data-anim="mosaico" className="relative flex flex-1 items-center justify-center px-4 pb-14 lg:px-6">
        <div data-anim="escena" className="grid w-full max-w-xl grid-cols-2 gap-3 lg:relative lg:block lg:aspect-[1392/850] lg:w-[min(100%,calc((100svh-11.5rem)*1.6376))] lg:max-w-(--ancho)">
          {/* Titular */}
          <div data-anim="pieza" className={`${TARJETA} grano-fondo col-span-2 aspect-[600/528] bg-[linear-gradient(139deg,#2b17a8,#5b3df5_50%,#a855f7)] text-white lg:absolute lg:left-0 lg:top-0 lg:h-[67.005%] lg:w-[43.103%]`}>
            <div className="absolute inset-0 flex flex-col justify-between p-[6.5cqw]">
              <h1>
                <span className={`${ANTON} block whitespace-nowrap text-[19cqw] leading-[1.12]`}>
                  {[poster.antes, poster.despues].map((linea, i) => (
                    // El relleno de arriba le deja lugar a la tilde de LÍNEA dentro de la máscara
                    <span key={linea} className={`-mt-[0.2em] block overflow-hidden pt-[0.2em] ${i ? "text-[#c8f169]" : ""}`}>
                      <span data-anim="linea" className="block">{linea} </span>
                    </span>
                  ))}
                </span>
                <span className="mt-[2cqw] block font-heading text-[6.4cqw] leading-[1.2]">{poster.claras}</span>
              </h1>
              <div className="flex flex-col items-start gap-[3cqw]">
                <p className="text-[max(0.8rem,3.5cqw)] leading-[1.35] text-white/90">{poster.bajada}</p>
                <Link href={entrada} className="rounded-full bg-[#c8f169] px-[6cqw] py-[3.2cqw] text-[max(0.85rem,3.2cqw)] font-bold text-tinta-12 transition-transform hover:-translate-y-0.5">
                  {conSesion ? t.irAlPanel : h.crear} ↗
                </Link>
              </div>
            </div>
          </div>

          {/* Ella, saliéndose de su arco */}
          <div className="@container pointer-events-none relative col-span-2 aspect-[520/776] lg:absolute lg:z-10 lg:left-[39.943%] lg:top-[1.523%] lg:h-[98.477%] lg:w-[37.356%]">
            <div data-anim="pieza" className="grano-fondo absolute left-[11.538cqw] top-[19.231cqw] bottom-0 w-[76.923cqw] overflow-hidden rounded-[1.75rem] bg-[linear-gradient(180deg,#7c5cff,#6ec8ff_50%,#7ff0d8)] shadow-[0_14px_30px_rgba(42,26,138,0.18)]">
              <div className="absolute left-1/2 top-[50%] size-[110cqw] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(255,255,255,0.55),transparent)]" />
            </div>
            <div data-anim="foto" className="pointer-events-none absolute inset-0 overflow-hidden">
              <Image src="/landing/hero/vendedora.png" alt={h.foto} fill preload sizes="(min-width: 1024px) 37vw, 100vw" className="object-cover object-top" />
            </div>
            <div data-anim="aviso" aria-hidden="true" className="absolute bottom-[14cqw] left-[4cqw] flex items-center gap-[3cqw] rounded-[5cqw] bg-white/90 p-[2.5cqw] pr-[4cqw] shadow-[0_18px_30px_-12px_rgba(14,31,43,0.45)] backdrop-blur-md">
              <span data-anim="moneda-origen" className="grid size-[10cqw] place-items-center rounded-[3cqw] bg-violeta-9 font-heading text-[5cqw] text-white">$</span>
              <span className="leading-tight">
                <b className="block text-[3.6cqw]">{venta.titulo}</b>
                <span className="block text-[3cqw] text-[#5c6975]">{venta.texto}</span>
              </span>
              <b className={`${ANTON} text-[6.5cqw] font-normal text-turquesa-11`}>{venta.monto}</b>
            </div>
          </div>

          {/* 1. Te preguntan */}
          <div data-anim="pieza" className={`${TARJETA} grano-fondo aspect-[292/244] bg-[linear-gradient(140deg,#fff,#e4deff)] lg:absolute lg:bottom-0 lg:left-0 lg:h-[30.964%] lg:w-[20.977%]`}>
            <Image data-anim="kori" src="/kora/kori-saludo.svg" alt="" width={420} height={420} unoptimized className="pointer-events-none absolute right-[2cqw] top-[1cqw] w-[27cqw]" />
            <p className="absolute left-[8.219cqw] top-[7.5cqw] text-[4.795cqw] font-bold text-[#5c6975]">{chat.titulo}</p>
            <p data-anim="burbuja" className="absolute left-[8.219cqw] top-[20.548cqw] flex h-[17.123cqw] items-center whitespace-nowrap rounded-[6.849cqw] bg-[#eceef5] px-[6.164cqw] text-[5.822cqw]">{chat.pregunta}</p>
            <p data-anim="burbuja" className="absolute right-[8.219cqw] top-[42.466cqw] flex h-[17.123cqw] items-center whitespace-nowrap rounded-[6.849cqw] bg-tinta-12 px-[6.164cqw] text-[5.822cqw] text-white">{chat.respuesta} ↗</p>
            <p className="absolute bottom-[6cqw] left-[8.219cqw] text-[5.137cqw] text-[#5c6975]">{chat.pie}</p>
          </div>

          {/* 2. La blusa que te preguntaron */}
          <div data-anim="pieza" className={`${TARJETA} aspect-[292/244] bg-[#8fd3e0] lg:absolute lg:bottom-0 lg:left-[22.126%] lg:h-[30.964%] lg:w-[20.977%]`}>
            <Image src="/landing/hero/blusa.png" alt={producto.foto} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-cover object-[50%_35%]" />
            <div className="absolute inset-x-[5cqw] bottom-[5cqw] flex items-center justify-between rounded-[5cqw] bg-white px-[6cqw] py-[3cqw]">
              <p className="leading-tight">
                <span className="block font-heading text-[6.5cqw]">{producto.nombre}</span>
                <span className="text-[4.8cqw] text-[#5c6975]">{producto.quedan}</span>
              </p>
              <p className={`${ANTON} text-[11cqw] leading-tight text-violeta-9`}>{producto.precio}</p>
            </div>
          </div>

          {/* 3. El recibo: cuánto ganaste de verdad */}
          <div data-anim="pieza" className={`${TARJETA} grano-fondo col-span-2 aspect-[360/392] bg-[linear-gradient(145deg,#0e1f2b,#1c1f5e_50%,#3b22a8)] lg:absolute lg:right-0 lg:top-0 lg:h-[49.746%] lg:w-[25.862%]`}>
            <div className="absolute inset-[6cqw] flex flex-col rounded-[5cqw] bg-white p-[6cqw]">
              <p className="font-heading text-[7cqw] leading-tight">{recibo.titulo}</p>
              <p className="text-[4.2cqw] text-[#5c6975]">{recibo.detalle}</p>
              <dl className="mt-[5cqw] flex flex-col gap-[2.5cqw] text-[5cqw]">
                {recibo.renglones.map((r) => (
                  <div key={r.nombre} data-anim="renglon" className="flex justify-between">
                    <dt className="text-[#5c6975]">{r.nombre}</dt>
                    <dd className="font-bold">{r.valor}</dd>
                  </div>
                ))}
              </dl>
              <div data-anim="moneda-destino" className="mt-auto flex items-center justify-between rounded-[4cqw] bg-[#c8f169] px-[4cqw] py-[1.5cqw]">
                <p className="font-heading text-[6.5cqw]">{recibo.total}</p>
                <p className={`${ANTON} text-[17cqw] leading-[1.25]`}>
                  $<span data-anim="monto" data-monto={recibo.monto}>{recibo.monto}</span>
                </p>
              </div>
            </div>
          </div>

          {/* 4. Enviado */}
          <div data-anim="pieza" className={`${TARJETA} grano-fondo col-span-2 aspect-[360/254] bg-[linear-gradient(140deg,#0e9f92,#2fd0c0_50%,#8fe8ff)] lg:absolute lg:right-0 lg:top-[51.777%] lg:h-[32.234%] lg:w-[25.862%]`}>
            <p className="absolute left-[8.219cqw] top-[6cqw] font-heading text-[7.534cqw]">{pedido.titulo}</p>
            <p className={`${ANTON} absolute left-[8.219cqw] top-[16cqw] whitespace-nowrap text-[17cqw] leading-[1.4] text-white`}>{pedido.estado} <span data-anim="check" className="ml-[0.12em] inline-grid size-[0.95em] place-items-center rounded-full bg-[#c8f169] align-[-0.1em] shadow-[0_0.08em_0_rgba(14,31,43,0.25)]">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[62%] fill-none stroke-tinta-12 stroke-[3.5] [stroke-linecap:round] [stroke-linejoin:round]">
                  <path data-anim="trazo" pathLength={1} d="M4.5 12.5l5 5L19.5 7" className="[stroke-dasharray:1]" />
                </svg>
              </span></p>
            <p className="absolute left-[8.219cqw] top-[40cqw] text-[5.137cqw]">{pedido.detalle}</p>
            <svg viewBox="0 0 248 42" preserveAspectRatio="none" aria-hidden="true" className="absolute bottom-[6cqw] left-[8.219cqw] h-[12cqw] w-[84.932cqw] fill-tinta-12">
              {CODIGO.map(([x, ancho]) => (
                <rect key={x} x={x} width={ancho} height="42" />
              ))}
              <rect data-anim="escaner" y="-3" width="3" height="48" className="invisible fill-white" />
            </svg>
          </div>

          {/* Compartir */}
          <Link href={entrada} data-anim="pieza" className={`${TARJETA} grano-fondo group col-span-2 block aspect-[360/110] bg-[linear-gradient(163deg,#e4ff8f,#c8f169_50%,#7fe7b0)] lg:absolute lg:bottom-0 lg:right-0 lg:h-[13.959%] lg:w-[25.862%]`}>
            <span className="flex h-full items-center justify-between px-[7.778cqw]">
              <span className="leading-snug">
                <span className="block font-heading text-[6.667cqw]">{compartir.titulo}</span>
                <span className="text-[4.167cqw]">{compartir.redes}</span>
              </span>
              <span data-anim="flecha" aria-hidden="true" className="grid size-[15.556cqw] place-items-center rounded-full bg-tinta-12 text-[7.222cqw] font-bold text-white transition-transform group-hover:rotate-45">↗</span>
            </span>
          </Link>

          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} data-anim="moneda" aria-hidden="true" className="invisible absolute left-0 top-0 z-20 size-10 max-lg:hidden">
              {/* La cara gira sola: el canto oscuro y el brillo le dan grosor */}
              <span data-anim="cara" className="grid size-full place-items-center rounded-full border-2 border-tinta-12 bg-[radial-gradient(circle_at_32%_28%,#f6ffd6,#c8f169_45%,#8fc52c)] shadow-[3px_2px_0_#3f5c0c,0_10px_16px_-4px_rgba(14,31,43,0.35)]">
                <span className="grid size-[72%] place-items-center rounded-full border-2 border-[#5f8417]/60 font-heading text-lg leading-none text-[#2f4a05] [text-shadow:0_1px_0_#f6ffd6]">$</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </HeroAnimaciones>
  );
}
