"use client";

/** Interruptor con título: es un checkbox de verdad (teclado y lectores de pantalla lo entienden). */
export function Interruptor({
  titulo,
  ayuda,
  activo,
  onCambio,
  name,
  etiqueta,
  disabled,
  soloSwitch,
}: {
  titulo: string;
  ayuda?: string;
  activo: boolean;
  onCambio: (v: boolean) => void;
  /** Si va dentro de un formulario, el nombre con el que viaja ("on" cuando está prendido) */
  name?: string;
  /** Para lectores de pantalla, cuando hay varios en la pantalla y el título solo no dice de qué es */
  etiqueta?: string;
  disabled?: boolean;
  /** Solo el interruptor (el título y la ayuda los pone quien lo usa); el título queda como etiqueta para lectores */
  soloSwitch?: boolean;
}) {
  return (
    <label className="group flex min-h-[40px] cursor-pointer items-center gap-3 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45">
      {!soloSwitch && (

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-base font-semibold leading-snug">{titulo}</span>
        {ayuda && <span className="mt-0.5 text-sm leading-snug text-texto-2">{ayuda}</span>}
      </span>
      )}
      <input
        type="checkbox"
        role="switch"
        name={name}
        aria-label={soloSwitch ? titulo : etiqueta}
        checked={activo}
        disabled={disabled}
        onChange={(e) => onCambio(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-[24px] w-[42px] shrink-0 rounded-full bg-linea-fuerte transition-colors duration-[180ms] ease-kora group-hover:bg-texto-3 peer-checked:bg-primary peer-checked:group-hover:bg-primary-hover peer-focus-visible:outline-[1.5px] peer-focus-visible:outline-offset-1 peer-focus-visible:outline-primary peer-checked:[&>span]:translate-x-[18px]"
      >
        <span className="absolute top-[2px] left-[2px] size-[20px] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.27)] transition-transform duration-[220ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-active:scale-x-110" />
      </span>
    </label>
  );
}
