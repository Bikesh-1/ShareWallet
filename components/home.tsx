import Addfriend from "./addfriend";
import FriendList from "./friendlist";
import Group from "./group";
import Userdetails from "./userdetailsCard";
import Welcomemsg from "./welcomemsg";
import { ArrowUpRight } from "lucide-react";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-8 px-1 py-3 sm:px-2 lg:space-y-10">
      <section className="grid grid-cols-1 items-stretch gap-4 2xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.65fr)]">
        <Welcomemsg />
        <Addfriend />
      </section>

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:gap-12">
        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-stone-200 pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]">Your shared plans</p>
              <h2 className="mt-1 font-serif text-3xl tracking-tight text-stone-950 sm:text-4xl">Groups & goals</h2>
              <p className="mt-2 text-sm text-stone-500">A little progress, made together.</p>
            </div>
            <span className="text-xs text-[#171717]">Your workspace <ArrowUpRight size={13} className="ml-1 inline" /></span>
          </div>
          <Group />
        </section>

        <aside className="min-w-0 space-y-5 xl:sticky xl:top-6">
          <Userdetails />
          <FriendList />
          <div className="border-t border-stone-200 pt-4">
            <p className="font-serif text-xl text-stone-900">Better, together.</p>
            <p className="mt-2 text-sm leading-6 text-stone-500">Invite people you trust and turn everyday saving into a shared habit.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
