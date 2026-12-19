import { JoinlistForm } from "@/features/joinlist/ui/JoinlistForm";
import { textos } from "@/lib/textos";

// La landing se rehace desde cero. Mientras tanto, la portada solo recoge la joinlist: quien se apunta pasa a ser
// cuenta cuando la admin la invita (ver docs/FEATURES.md, "Joinlist").
export default function Portada() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold leading-tight">{textos.joinlist.titulo}</h1>
        <p className="text-texto-2">{textos.joinlist.descripcion}</p>
      </div>
      <JoinlistForm />
    </main>
  );
}
